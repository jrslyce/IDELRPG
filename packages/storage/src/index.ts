import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import {
  createId,
  levelForXp,
  nowIso,
  type Companion,
  type Hero,
  type PlayerProfile,
  type Quest,
  type QuestStatus,
  type QuestType,
  type RewardEvent,
  type ValidationRun
} from "@idelrpg/core";

let sqlitePromise: Promise<SqlJsStatic> | null = null;

export interface GameStatePath {
  rootDir: string;
  stateDir: string;
  dbPath: string;
}

export interface ProfileSnapshot {
  profile: PlayerProfile;
  hero: Hero;
  companions: Companion[];
  completedQuestCount: number;
  latestRewards: RewardEvent[];
}

export class GameStore {
  private constructor(
    private readonly SQL: SqlJsStatic,
    private readonly db: Database,
    readonly paths: GameStatePath
  ) {}

  static async open(cwd = process.cwd()): Promise<GameStore> {
    const SQL = await getSqlite();
    const paths = await resolveStatePath(cwd);
    await mkdir(paths.stateDir, { recursive: true });
    const db = existsSync(paths.dbPath)
      ? new SQL.Database(await readFile(paths.dbPath))
      : new SQL.Database();
    const store = new GameStore(SQL, db, paths);
    store.migrate();
    await store.persist();
    return store;
  }

  async close(): Promise<void> {
    await this.persist();
    this.db.close();
  }

  isInitialized(): boolean {
    return this.getProfile() !== null;
  }

  async initialize(profileName = "Player"): Promise<ProfileSnapshot> {
    const existing = this.getProfileSnapshot();
    if (existing) {
      return existing;
    }

    const createdAt = nowIso();
    const profile: PlayerProfile = {
      id: createId("player"),
      name: profileName,
      createdAt
    };
    const hero: Hero = {
      id: createId("hero"),
      profileId: profile.id,
      name: "Guild Commander",
      level: 1,
      xp: 0,
      completedQuestCount: 0
    };
    const patchling: Companion = {
      id: "patchling",
      profileId: profile.id,
      name: "Patchling",
      specialty: "Small code changes",
      level: 1,
      xp: 0,
      unlockedAt: createdAt
    };

    this.db.run("INSERT INTO profile (id, name, created_at) VALUES (?, ?, ?)", [profile.id, profile.name, profile.createdAt]);
    this.db.run("INSERT INTO hero (id, profile_id, name, level, xp, completed_quest_count) VALUES (?, ?, ?, ?, ?, ?)", [
      hero.id,
      hero.profileId,
      hero.name,
      hero.level,
      hero.xp,
      hero.completedQuestCount
    ]);
    this.db.run("INSERT INTO companions (id, profile_id, name, specialty, level, xp, unlocked_at) VALUES (?, ?, ?, ?, ?, ?, ?)", [
      patchling.id,
      patchling.profileId,
      patchling.name,
      patchling.specialty,
      patchling.level,
      patchling.xp,
      patchling.unlockedAt
    ]);

    await this.persist();
    return this.getProfileSnapshotOrThrow();
  }

  insertQuest(quest: Quest): void {
    this.db.run(
      `INSERT INTO quests (
        id, title, type, source, goal, done_criteria_json, validation_command,
        difficulty, risk, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        quest.id,
        quest.title,
        quest.type,
        quest.source,
        quest.goal,
        JSON.stringify(quest.doneCriteria),
        quest.validationCommand,
        quest.difficulty,
        quest.risk,
        quest.status,
        quest.createdAt,
        quest.updatedAt
      ]
    );
  }

  updateQuest(quest: Quest): void {
    this.db.run(
      `UPDATE quests
       SET title = ?, type = ?, source = ?, goal = ?, done_criteria_json = ?,
           validation_command = ?, difficulty = ?, risk = ?, status = ?, updated_at = ?
       WHERE id = ?`,
      [
        quest.title,
        quest.type,
        quest.source,
        quest.goal,
        JSON.stringify(quest.doneCriteria),
        quest.validationCommand,
        quest.difficulty,
        quest.risk,
        quest.status,
        quest.updatedAt,
        quest.id
      ]
    );
  }

  listQuests(): Quest[] {
    const rows = this.selectRows("SELECT * FROM quests ORDER BY created_at DESC");
    return rows.map(rowToQuest);
  }

  getQuest(id: string): Quest | null {
    const stmt = this.db.prepare("SELECT * FROM quests WHERE id = ?");
    try {
      stmt.bind([id]);
      return stmt.step() ? rowToQuest(stmt.getAsObject()) : null;
    } finally {
      stmt.free();
    }
  }

  getCurrentQuest(): Quest | null {
    const stmt = this.db.prepare("SELECT * FROM quests WHERE status IN ('active', 'validating', 'validated') ORDER BY updated_at DESC LIMIT 1");
    try {
      return stmt.step() ? rowToQuest(stmt.getAsObject()) : null;
    } finally {
      stmt.free();
    }
  }

  insertValidationRun(run: ValidationRun): void {
    this.db.run(
      `INSERT INTO validation_runs (
        id, quest_id, command, status, exit_code, duration_ms, output, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [run.id, run.questId, run.command, run.status, run.exitCode, run.durationMs, run.output, run.createdAt]
    );
  }

  hasPassingValidation(questId: string): boolean {
    const stmt = this.db.prepare("SELECT 1 FROM validation_runs WHERE quest_id = ? AND status = 'passed' LIMIT 1");
    try {
      stmt.bind([questId]);
      return stmt.step();
    } finally {
      stmt.free();
    }
  }

  hasRewardForQuest(questId: string): boolean {
    const stmt = this.db.prepare("SELECT 1 FROM reward_events WHERE quest_id = ? LIMIT 1");
    try {
      stmt.bind([questId]);
      return stmt.step();
    } finally {
      stmt.free();
    }
  }

  insertRewardEvent(event: RewardEvent): void {
    this.db.run(
      "INSERT INTO reward_events (id, quest_id, hero_xp, companion_xp_json, tokens_json, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [
        event.id,
        event.questId,
        event.heroXp,
        JSON.stringify(event.companionXp),
        JSON.stringify(event.tokens),
        event.message,
        event.createdAt
      ]
    );
  }

  applyReward(event: RewardEvent): void {
    const hero = this.getHeroOrThrow();
    const nextXp = hero.xp + event.heroXp;
    this.db.run("UPDATE hero SET xp = ?, level = ?, completed_quest_count = completed_quest_count + 1 WHERE id = ?", [
      nextXp,
      levelForXp(nextXp),
      hero.id
    ]);

    for (const [companionId, xp] of Object.entries(event.companionXp)) {
      const companion = this.getCompanion(companionId);
      if (!companion) {
        continue;
      }
      const companionXp = companion.xp + xp;
      this.db.run("UPDATE companions SET xp = ?, level = ? WHERE id = ?", [companionXp, levelForXp(companionXp), companion.id]);
    }
  }

  getProfileSnapshot(): ProfileSnapshot | null {
    const profile = this.getProfile();
    if (!profile) {
      return null;
    }
    const hero = this.getHeroOrThrow();
    return {
      profile,
      hero,
      companions: this.listCompanions(),
      completedQuestCount: hero.completedQuestCount,
      latestRewards: this.listRewardEvents(5)
    };
  }

  getProfileSnapshotOrThrow(): ProfileSnapshot {
    const snapshot = this.getProfileSnapshot();
    if (!snapshot) {
      throw new Error("IDEL RPG is not initialized. Run `idelrpg init` first.");
    }
    return snapshot;
  }

  async persist(): Promise<void> {
    await writeFile(this.paths.dbPath, Buffer.from(this.db.export()));
  }

  private migrate(): void {
    this.db.run(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        applied_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS profile (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS hero (
        id TEXT PRIMARY KEY,
        profile_id TEXT NOT NULL,
        name TEXT NOT NULL,
        level INTEGER NOT NULL,
        xp INTEGER NOT NULL,
        completed_quest_count INTEGER NOT NULL,
        FOREIGN KEY (profile_id) REFERENCES profile(id)
      );

      CREATE TABLE IF NOT EXISTS companions (
        id TEXT PRIMARY KEY,
        profile_id TEXT NOT NULL,
        name TEXT NOT NULL,
        specialty TEXT NOT NULL,
        level INTEGER NOT NULL,
        xp INTEGER NOT NULL,
        unlocked_at TEXT NOT NULL,
        FOREIGN KEY (profile_id) REFERENCES profile(id)
      );

      CREATE TABLE IF NOT EXISTS quests (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        type TEXT NOT NULL,
        source TEXT NOT NULL,
        goal TEXT NOT NULL,
        done_criteria_json TEXT NOT NULL,
        validation_command TEXT NOT NULL,
        difficulty TEXT NOT NULL,
        risk TEXT NOT NULL,
        status TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS validation_runs (
        id TEXT PRIMARY KEY,
        quest_id TEXT NOT NULL,
        command TEXT NOT NULL,
        status TEXT NOT NULL,
        exit_code INTEGER,
        duration_ms INTEGER NOT NULL,
        output TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (quest_id) REFERENCES quests(id)
      );

      CREATE TABLE IF NOT EXISTS reward_events (
        id TEXT PRIMARY KEY,
        quest_id TEXT NOT NULL,
        hero_xp INTEGER NOT NULL,
        companion_xp_json TEXT NOT NULL,
        tokens_json TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (quest_id) REFERENCES quests(id)
      );
    `);
  }

  private getProfile(): PlayerProfile | null {
    const stmt = this.db.prepare("SELECT * FROM profile LIMIT 1");
    try {
      if (!stmt.step()) {
        return null;
      }
      const row = stmt.getAsObject();
      return {
        id: String(row.id),
        name: String(row.name),
        createdAt: String(row.created_at)
      };
    } finally {
      stmt.free();
    }
  }

  private getHeroOrThrow(): Hero {
    const stmt = this.db.prepare("SELECT * FROM hero LIMIT 1");
    try {
      if (!stmt.step()) {
        throw new Error("IDEL RPG is not initialized. Run `idelrpg init` first.");
      }
      return rowToHero(stmt.getAsObject());
    } finally {
      stmt.free();
    }
  }

  private getCompanion(id: string): Companion | null {
    const stmt = this.db.prepare("SELECT * FROM companions WHERE id = ?");
    try {
      stmt.bind([id]);
      return stmt.step() ? rowToCompanion(stmt.getAsObject()) : null;
    } finally {
      stmt.free();
    }
  }

  private listCompanions(): Companion[] {
    return this.selectRows("SELECT * FROM companions ORDER BY unlocked_at ASC").map(rowToCompanion);
  }

  private listRewardEvents(limit: number): RewardEvent[] {
    const stmt = this.db.prepare("SELECT * FROM reward_events ORDER BY created_at DESC LIMIT ?");
    try {
      stmt.bind([limit]);
      const rows = [];
      while (stmt.step()) {
        rows.push(rowToRewardEvent(stmt.getAsObject()));
      }
      return rows;
    } finally {
      stmt.free();
    }
  }

  private selectRows(sql: string): Record<string, unknown>[] {
    const stmt = this.db.prepare(sql);
    try {
      const rows: Record<string, unknown>[] = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject());
      }
      return rows;
    } finally {
      stmt.free();
    }
  }
}

export async function resolveStatePath(cwd: string): Promise<GameStatePath> {
  const rootDir = findGitRoot(cwd) ?? cwd;
  const stateDir = path.join(rootDir, ".ide-rpg");
  return {
    rootDir,
    stateDir,
    dbPath: path.join(stateDir, "ide-rpg.sqlite")
  };
}

async function getSqlite(): Promise<SqlJsStatic> {
  sqlitePromise ??= initSqlJs();
  return sqlitePromise;
}

function findGitRoot(start: string): string | null {
  let current = path.resolve(start);
  while (true) {
    if (existsSync(path.join(current, ".git"))) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) {
      return null;
    }
    current = parent;
  }
}

function rowToQuest(row: Record<string, unknown>): Quest {
  return {
    id: String(row.id),
    title: String(row.title),
    type: String(row.type) as QuestType,
    source: String(row.source),
    goal: String(row.goal),
    doneCriteria: JSON.parse(String(row.done_criteria_json)),
    validationCommand: String(row.validation_command),
    difficulty: String(row.difficulty) as Quest["difficulty"],
    risk: String(row.risk) as Quest["risk"],
    status: String(row.status) as QuestStatus,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

function rowToHero(row: Record<string, unknown>): Hero {
  return {
    id: String(row.id),
    profileId: String(row.profile_id),
    name: String(row.name),
    level: Number(row.level),
    xp: Number(row.xp),
    completedQuestCount: Number(row.completed_quest_count)
  };
}

function rowToCompanion(row: Record<string, unknown>): Companion {
  return {
    id: String(row.id),
    profileId: String(row.profile_id),
    name: String(row.name),
    specialty: String(row.specialty),
    level: Number(row.level),
    xp: Number(row.xp),
    unlockedAt: String(row.unlocked_at)
  };
}

function rowToRewardEvent(row: Record<string, unknown>): RewardEvent {
  return {
    id: String(row.id),
    questId: String(row.quest_id),
    heroXp: Number(row.hero_xp),
    companionXp: JSON.parse(String(row.companion_xp_json)),
    tokens: JSON.parse(String(row.tokens_json)),
    message: String(row.message),
    createdAt: String(row.created_at)
  };
}
