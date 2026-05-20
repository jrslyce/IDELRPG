import { randomUUID } from "node:crypto";

export const QUEST_TYPES = [
  "bug_hunt",
  "feature_expedition",
  "test_forge",
  "refactor_ruins",
  "lint_cleanup",
  "docs_revival"
] as const;

export const DIFFICULTIES = ["trivial", "small", "medium", "large", "epic"] as const;
export const QUEST_STATUSES = ["created", "active", "validating", "validated", "claimed", "abandoned", "blocked"] as const;

export type QuestType = (typeof QUEST_TYPES)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];
export type QuestStatus = (typeof QUEST_STATUSES)[number];

export interface PlayerProfile {
  id: string;
  name: string;
  createdAt: string;
}

export interface Hero {
  id: string;
  profileId: string;
  name: string;
  level: number;
  xp: number;
  completedQuestCount: number;
}

export interface Companion {
  id: string;
  profileId: string;
  name: string;
  specialty: string;
  level: number;
  xp: number;
  unlockedAt: string;
}

export interface Quest {
  id: string;
  title: string;
  type: QuestType;
  source: string;
  goal: string;
  doneCriteria: string[];
  validationCommand: string;
  difficulty: Difficulty;
  risk: "low" | "medium" | "high";
  status: QuestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ValidationRun {
  id: string;
  questId: string;
  command: string;
  status: "passed" | "failed";
  exitCode: number | null;
  durationMs: number;
  output: string;
  createdAt: string;
}

export interface RewardEvent {
  id: string;
  questId: string;
  heroXp: number;
  companionXp: Record<string, number>;
  tokens: string[];
  message: string;
  createdAt: string;
}

export interface CreateQuestInput {
  title: string;
  type: QuestType;
  doneCriteria: string[];
  validationCommand: string;
  goal?: string;
  difficulty?: Difficulty;
  source?: string;
  risk?: "low" | "medium" | "high";
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function createId(prefix: string): string {
  return `${prefix}_${randomUUID().slice(0, 8)}`;
}

export function createQuest(input: CreateQuestInput): Quest {
  assertQuestType(input.type);
  const timestamp = nowIso();
  return {
    id: createId("quest"),
    title: requiredString(input.title, "title"),
    type: input.type,
    source: input.source ?? "manual",
    goal: input.goal?.trim() || input.title.trim(),
    doneCriteria: nonEmptyList(input.doneCriteria, "done criteria"),
    validationCommand: requiredString(input.validationCommand, "validation command"),
    difficulty: input.difficulty ?? "small",
    risk: input.risk ?? "low",
    status: "created",
    createdAt: timestamp,
    updatedAt: timestamp
  };
}

export function startQuest(quest: Quest): Quest {
  if (quest.status !== "created") {
    throw new Error(`Only created quests can be started. Quest ${quest.id} is ${quest.status}.`);
  }
  return { ...quest, status: "active", updatedAt: nowIso() };
}

export function markQuestValidating(quest: Quest): Quest {
  if (quest.status !== "active" && quest.status !== "validated") {
    throw new Error(`Only active quests can be validated. Quest ${quest.id} is ${quest.status}.`);
  }
  return { ...quest, status: "validating", updatedAt: nowIso() };
}

export function applyValidationResult(quest: Quest, passed: boolean): Quest {
  if (quest.status !== "validating" && quest.status !== "active" && quest.status !== "validated") {
    throw new Error(`Validation cannot be applied to a ${quest.status} quest.`);
  }
  return { ...quest, status: passed ? "validated" : "active", updatedAt: nowIso() };
}

export function claimQuest(quest: Quest): Quest {
  if (quest.status !== "validated") {
    throw new Error(`Quest ${quest.id} needs a passing validation before it can be claimed.`);
  }
  return { ...quest, status: "claimed", updatedAt: nowIso() };
}

export function levelForXp(xp: number): number {
  return Math.floor(xp / 100) + 1;
}

export function assertQuestType(value: string): asserts value is QuestType {
  if (!QUEST_TYPES.includes(value as QuestType)) {
    throw new Error(`Unknown quest type "${value}". Choose one of: ${QUEST_TYPES.join(", ")}.`);
  }
}

export function assertDifficulty(value: string): asserts value is Difficulty {
  if (!DIFFICULTIES.includes(value as Difficulty)) {
    throw new Error(`Unknown difficulty "${value}". Choose one of: ${DIFFICULTIES.join(", ")}.`);
  }
}

function requiredString(value: string, label: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new Error(`Missing required ${label}.`);
  }
  return trimmed;
}

function nonEmptyList(value: string[], label: string): string[] {
  const cleaned = value.map((entry) => entry.trim()).filter(Boolean);
  if (cleaned.length === 0) {
    throw new Error(`Missing required ${label}.`);
  }
  return cleaned;
}
