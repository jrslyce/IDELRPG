#!/usr/bin/env node
import { Command, CommanderError } from "commander";
import {
  applyValidationResult,
  assertDifficulty,
  assertQuestType,
  claimQuest,
  createId,
  createQuest,
  markQuestValidating,
  nowIso,
  startQuest,
  type Difficulty,
  type QuestType,
  type RewardEvent,
  type ValidationRun
} from "@idelrpg/core";
import { calculateReward } from "@idelrpg/scoring";
import { GameStore } from "@idelrpg/storage";
import { runValidationCommand } from "@idelrpg/validation";

export interface CliIo {
  stdout: (message: string) => void;
  stderr: (message: string) => void;
}

export interface CliRunOptions {
  cwd?: string;
  io?: CliIo;
}

interface QuestCreateOptions {
  title: string;
  type: string;
  done: string[];
  validation: string;
  goal?: string;
  difficulty?: string;
}

export async function runCli(argv = process.argv, options: CliRunOptions = {}): Promise<number> {
  const io = options.io ?? {
    stdout: (message) => process.stdout.write(message),
    stderr: (message) => process.stderr.write(message)
  };
  const cwd = options.cwd ?? process.cwd();
  const program = new Command();

  program
    .name("idelrpg")
    .description("Local-first RPG progression for validated software work")
    .version("0.1.0")
    .exitOverride()
    .configureOutput({
      writeOut: (message) => io.stdout(message),
      writeErr: (message) => io.stderr(message)
    });

  program
    .command("init")
    .description("Create repo-local IDEL RPG state")
    .option("--name <name>", "player name", "Player")
    .action(async (opts: { name: string }) => {
      const store = await GameStore.open(cwd);
      try {
        const snapshot = await store.initialize(opts.name);
        io.stdout(`IDEL RPG initialized at ${store.paths.dbPath}\n`);
        io.stdout(`Hero: ${snapshot.hero.name} (Level ${snapshot.hero.level}, ${snapshot.hero.xp} XP)\n`);
        io.stdout(`Companion unlocked: ${snapshot.companions[0]?.name ?? "Patchling"}\n`);
      } finally {
        await store.close();
      }
    });

  const quest = program.command("quest").description("Manage quests");

  quest
    .command("create")
    .description("Create a quest with done criteria and a validation command")
    .requiredOption("--title <title>", "quest title")
    .requiredOption("--type <type>", "quest type")
    .requiredOption("--done <criteria>", "done criteria; repeat for multiple criteria", collect, [])
    .requiredOption("--validation <command>", "validation command")
    .option("--goal <goal>", "quest goal")
    .option("--difficulty <difficulty>", "quest difficulty", "small")
    .action(async (opts: QuestCreateOptions) => {
      assertQuestType(opts.type);
      assertDifficulty(opts.difficulty ?? "small");
      const store = await openInitializedStore(cwd);
      try {
        const created = createQuest({
          title: opts.title,
          type: opts.type as QuestType,
          doneCriteria: opts.done,
          validationCommand: opts.validation,
          goal: opts.goal,
          difficulty: opts.difficulty as Difficulty
        });
        store.insertQuest(created);
        io.stdout(`Quest created: ${created.title}\n`);
        io.stdout(`ID: ${created.id}\n`);
        io.stdout(`Type: ${created.type} | Difficulty: ${created.difficulty}\n`);
        io.stdout(`Validation: ${created.validationCommand}\n`);
      } finally {
        await store.close();
      }
    });

  quest
    .command("list")
    .description("List quests")
    .action(async () => {
      const store = await openInitializedStore(cwd);
      try {
        const quests = store.listQuests();
        if (quests.length === 0) {
          io.stdout("No quests yet. Create one with `idelrpg quest create`.\n");
          return;
        }
        for (const item of quests) {
          io.stdout(`${item.id}  ${item.status.padEnd(9)}  ${item.type.padEnd(18)}  ${item.title}\n`);
        }
      } finally {
        await store.close();
      }
    });

  quest
    .command("start")
    .description("Start a created quest")
    .argument("<id>", "quest id")
    .action(async (id: string) => {
      const store = await openInitializedStore(cwd);
      try {
        const existing = getQuestOrThrow(store, id);
        const active = startQuest(existing);
        store.updateQuest(active);
        io.stdout(`Quest started: ${active.title}\n`);
        io.stdout(`Run \`idelrpg validate\` when the work is ready.\n`);
      } finally {
        await store.close();
      }
    });

  program
    .command("validate")
    .description("Run the active quest validation command")
    .action(async () => {
      const store = await openInitializedStore(cwd);
      try {
        const quest = store.getCurrentQuest();
        if (!quest) {
          throw new Error("No active quest. Start one with `idelrpg quest start <id>`.");
        }

        const validating = markQuestValidating(quest);
        store.updateQuest(validating);
        io.stdout(`Validating quest: ${validating.title}\n`);
        io.stdout(`$ ${validating.validationCommand}\n`);

        const result = await runValidationCommand(validating.validationCommand, store.paths.rootDir);
        const run: ValidationRun = {
          id: createId("validation"),
          questId: validating.id,
          command: result.command,
          status: result.status,
          exitCode: result.exitCode,
          durationMs: result.durationMs,
          output: result.output,
          createdAt: nowIso()
        };
        store.insertValidationRun(run);
        store.updateQuest(applyValidationResult(validating, result.status === "passed"));

        if (result.status === "passed") {
          io.stdout(`Local Green earned in ${result.durationMs}ms.\n`);
          io.stdout("Run `idelrpg claim` to collect your reward.\n");
        } else {
          io.stderr(`Validation failed in ${result.durationMs}ms.\n`);
          if (result.output) {
            io.stderr(`${result.output}\n`);
          }
          io.stderr("Patch it up, then run `idelrpg validate` again.\n");
        }
      } finally {
        await store.close();
      }
    });

  program
    .command("claim")
    .description("Claim the active validated quest reward")
    .action(async () => {
      const store = await openInitializedStore(cwd);
      try {
        const quest = store.getCurrentQuest();
        if (!quest) {
          throw new Error("No validated quest is ready to claim.");
        }
        if (!store.hasPassingValidation(quest.id)) {
          throw new Error(`Quest ${quest.id} needs a passing validation before it can be claimed.`);
        }
        if (store.hasRewardForQuest(quest.id)) {
          throw new Error(`Quest ${quest.id} has already been claimed.`);
        }

        const claimed = claimQuest(quest);
        const reward = calculateReward(claimed);
        const event: RewardEvent = {
          id: createId("reward"),
          questId: claimed.id,
          heroXp: reward.heroXp,
          companionXp: reward.companionXp,
          tokens: reward.tokens,
          message: `Quest complete: ${claimed.title}`,
          createdAt: nowIso()
        };
        store.insertRewardEvent(event);
        store.applyReward(event);
        store.updateQuest(claimed);
        const profile = store.getProfileSnapshotOrThrow();

        io.stdout(`${event.message}\n`);
        io.stdout(`Earned: ${event.heroXp} XP, ${event.tokens.join(", ")} token\n`);
        io.stdout(`Patchling gained ${event.companionXp.patchling ?? 0} XP\n`);
        io.stdout(`Hero reached Level ${profile.hero.level}\n`);
      } finally {
        await store.close();
      }
    });

  program
    .command("profile")
    .description("Show hero progress")
    .action(async () => {
      const store = await openInitializedStore(cwd);
      try {
        const snapshot = store.getProfileSnapshotOrThrow();
        io.stdout(`${snapshot.hero.name}\n`);
        io.stdout(`Level: ${snapshot.hero.level}\n`);
        io.stdout(`XP: ${snapshot.hero.xp}\n`);
        io.stdout(`Completed quests: ${snapshot.hero.completedQuestCount}\n`);
        io.stdout("Companions:\n");
        for (const companion of snapshot.companions) {
          io.stdout(`- ${companion.name} Lv.${companion.level} (${companion.xp} XP): ${companion.specialty}\n`);
        }
        if (snapshot.latestRewards.length > 0) {
          io.stdout("Recent rewards:\n");
          for (const reward of snapshot.latestRewards) {
            io.stdout(`- ${reward.message} (${reward.heroXp} XP, ${reward.tokens.join(", ")})\n`);
          }
        }
      } finally {
        await store.close();
      }
    });

  try {
    await program.parseAsync(argv);
    return 0;
  } catch (error) {
    if (error instanceof CommanderError) {
      return error.exitCode;
    }
    io.stderr(`${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  }
}

function collect(value: string, previous: string[]): string[] {
  return [...previous, value];
}

async function openInitializedStore(cwd: string): Promise<GameStore> {
  const store = await GameStore.open(cwd);
  if (!store.isInitialized()) {
    await store.close();
    throw new Error("IDEL RPG is not initialized. Run `idelrpg init` first.");
  }
  return store;
}

function getQuestOrThrow(store: GameStore, id: string) {
  const quest = store.getQuest(id);
  if (!quest) {
    throw new Error(`Quest not found: ${id}`);
  }
  return quest;
}

if (require.main === module) {
  runCli().then((code) => {
    process.exitCode = code;
  });
}
