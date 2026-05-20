import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
  type CallToolResult,
  type Tool
} from "@modelcontextprotocol/sdk/types.js";
import {
  applyValidationResult,
  assertDifficulty,
  assertQuestType,
  claimQuest,
  createId,
  createQuest,
  nowIso,
  startQuest,
  type Difficulty,
  type Quest,
  type QuestType,
  type RewardEvent,
  type ValidationRun
} from "@idelrpg/core";
import { calculateReward } from "@idelrpg/scoring";
import { GameStore, type ProfileSnapshot } from "@idelrpg/storage";

export interface IdelRpgMcpServerOptions {
  cwd?: string;
}

type ToolArgs = Record<string, unknown>;

export function createIdelRpgMcpServer(options: IdelRpgMcpServerOptions = {}): Server {
  const cwd = options.cwd ?? process.cwd();
  const server = new Server(
    {
      name: "idelrpg",
      version: "0.1.0"
    },
    {
      capabilities: {
        tools: {},
        resources: {}
      },
      instructions:
        "Use IDEL RPG to track validated coding quests. Create quests before implementation, submit validation results after running real checks, and claim rewards only after passing validation."
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: TOOLS
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const args = request.params.arguments ?? {};
    switch (request.params.name) {
      case "initialize":
        return initialize(cwd, args);
      case "create_quest":
        return createQuestTool(cwd, args);
      case "list_quests":
        return listQuests(cwd);
      case "start_quest":
        return startQuestTool(cwd, args);
      case "get_current_quest":
        return getCurrentQuest(cwd);
      case "submit_validation_result":
        return submitValidationResult(cwd, args);
      case "claim_reward":
        return claimReward(cwd, args);
      case "show_profile":
        return showProfile(cwd);
      default:
        throw new Error(`Unknown IDEL RPG tool: ${request.params.name}`);
    }
  });

  server.setRequestHandler(ListResourcesRequestSchema, async () => ({
    resources: [
      {
        uri: "idelrpg://profile",
        name: "profile",
        title: "IDEL RPG Profile",
        description: "Hero profile, companions, completed quest count, and recent rewards.",
        mimeType: "application/json"
      },
      {
        uri: "idelrpg://quests/current",
        name: "current_quest",
        title: "Current IDEL RPG Quest",
        description: "The active or validated quest currently in progress.",
        mimeType: "application/json"
      },
      {
        uri: "idelrpg://quests",
        name: "quests",
        title: "IDEL RPG Quests",
        description: "All local IDEL RPG quests.",
        mimeType: "application/json"
      }
    ]
  }));

  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    const uri = request.params.uri;
    return withInitializedStore(cwd, async (store) => {
      if (uri === "idelrpg://profile") {
        return resourceJson(uri, store.getProfileSnapshotOrThrow());
      }
      if (uri === "idelrpg://quests/current") {
        return resourceJson(uri, { quest: store.getCurrentQuest() });
      }
      if (uri === "idelrpg://quests") {
        return resourceJson(uri, { quests: store.listQuests() });
      }
      throw new Error(`Unknown IDEL RPG resource: ${uri}`);
    });
  });

  return server;
}

const TOOLS: Tool[] = [
  {
    name: "initialize",
    title: "Initialize IDEL RPG",
    description: "Create repo-local IDEL RPG state, hero profile, and starting Patchling companion.",
    inputSchema: objectSchema({
      name: { type: "string", description: "Player name for the local profile.", default: "Player" }
    })
  },
  {
    name: "create_quest",
    title: "Create Quest",
    description: "Create an IDEL RPG quest with done criteria and a validation command.",
    inputSchema: objectSchema(
      {
        title: { type: "string" },
        type: { type: "string", enum: ["bug_hunt", "feature_expedition", "test_forge", "refactor_ruins", "lint_cleanup", "docs_revival"] },
        doneCriteria: { type: "array", items: { type: "string" } },
        validationCommand: { type: "string" },
        goal: { type: "string" },
        difficulty: { type: "string", enum: ["trivial", "small", "medium", "large", "epic"], default: "small" }
      },
      ["title", "type", "doneCriteria", "validationCommand"]
    )
  },
  {
    name: "list_quests",
    title: "List Quests",
    description: "List all local IDEL RPG quests.",
    inputSchema: objectSchema()
  },
  {
    name: "start_quest",
    title: "Start Quest",
    description: "Mark a created quest active.",
    inputSchema: objectSchema({ questId: { type: "string" } }, ["questId"])
  },
  {
    name: "get_current_quest",
    title: "Get Current Quest",
    description: "Return the active or validated quest, if any.",
    inputSchema: objectSchema()
  },
  {
    name: "submit_validation_result",
    title: "Submit Validation Result",
    description: "Record a validation result from a real command the agent or user already ran.",
    inputSchema: objectSchema(
      {
        questId: { type: "string" },
        command: { type: "string" },
        status: { type: "string", enum: ["passed", "failed"] },
        exitCode: { type: ["number", "null"] },
        durationMs: { type: "number", default: 0 },
        output: { type: "string", default: "" }
      },
      ["questId", "command", "status"]
    )
  },
  {
    name: "claim_reward",
    title: "Claim Reward",
    description: "Claim XP and tokens for a validated quest.",
    inputSchema: objectSchema({ questId: { type: "string" } })
  },
  {
    name: "show_profile",
    title: "Show Profile",
    description: "Show the local IDEL RPG hero profile, companions, and recent rewards.",
    inputSchema: objectSchema()
  }
];

async function initialize(cwd: string, args: ToolArgs): Promise<CallToolResult> {
  return withStore(cwd, async (store) => {
    const profile = await store.initialize(readString(args, "name", "Player"));
    return toolResult("IDEL RPG initialized.", profile);
  });
}

async function createQuestTool(cwd: string, args: ToolArgs): Promise<CallToolResult> {
  return withInitializedStore(cwd, async (store) => {
    const type = readRequiredString(args, "type");
    const difficulty = readString(args, "difficulty", "small");
    assertQuestType(type);
    assertDifficulty(difficulty);
    const quest = createQuest({
      title: readRequiredString(args, "title"),
      type: type as QuestType,
      doneCriteria: readRequiredStringArray(args, "doneCriteria"),
      validationCommand: readRequiredString(args, "validationCommand"),
      goal: readOptionalString(args, "goal"),
      difficulty: difficulty as Difficulty
    });
    store.insertQuest(quest);
    await store.persist();
    return toolResult(`Quest created: ${quest.title}`, quest);
  });
}

async function listQuests(cwd: string): Promise<CallToolResult> {
  return withInitializedStore(cwd, async (store) => {
    const quests = store.listQuests();
    return toolResult(`${quests.length} quest${quests.length === 1 ? "" : "s"} found.`, { quests });
  });
}

async function startQuestTool(cwd: string, args: ToolArgs): Promise<CallToolResult> {
  return withInitializedStore(cwd, async (store) => {
    const quest = getQuestOrThrow(store, readRequiredString(args, "questId"));
    const active = startQuest(quest);
    store.updateQuest(active);
    await store.persist();
    return toolResult(`Quest started: ${active.title}`, active);
  });
}

async function getCurrentQuest(cwd: string): Promise<CallToolResult> {
  return withInitializedStore(cwd, async (store) => {
    const quest = store.getCurrentQuest();
    return toolResult(quest ? `Current quest: ${quest.title}` : "No active quest.", { quest });
  });
}

async function submitValidationResult(cwd: string, args: ToolArgs): Promise<CallToolResult> {
  return withInitializedStore(cwd, async (store) => {
    const quest = getQuestOrThrow(store, readRequiredString(args, "questId"));
    if (quest.status !== "active" && quest.status !== "validated") {
      throw new Error(`Quest ${quest.id} must be active before validation can be submitted.`);
    }
    const status = readRequiredString(args, "status");
    if (status !== "passed" && status !== "failed") {
      throw new Error('Validation status must be "passed" or "failed".');
    }
    const run: ValidationRun = {
      id: createId("validation"),
      questId: quest.id,
      command: readRequiredString(args, "command"),
      status,
      exitCode: readNullableNumber(args, "exitCode"),
      durationMs: readNumber(args, "durationMs", 0),
      output: readString(args, "output", ""),
      createdAt: nowIso()
    };
    store.insertValidationRun(run);
    const updated = applyValidationResult(quest, status === "passed");
    store.updateQuest(updated);
    await store.persist();
    return toolResult(status === "passed" ? "Local Green recorded." : "Validation failure recorded.", {
      quest: updated,
      validationRun: run
    });
  });
}

async function claimReward(cwd: string, args: ToolArgs): Promise<CallToolResult> {
  return withInitializedStore(cwd, async (store) => {
    const questId = readOptionalString(args, "questId");
    const quest = questId ? getQuestOrThrow(store, questId) : store.getCurrentQuest();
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
    await store.persist();

    const profile = store.getProfileSnapshotOrThrow();
    return toolResult(formatReward(event, profile), { quest: claimed, reward: event, profile });
  });
}

async function showProfile(cwd: string): Promise<CallToolResult> {
  return withInitializedStore(cwd, async (store) => {
    const profile = store.getProfileSnapshotOrThrow();
    return toolResult(formatProfile(profile), profile);
  });
}

async function withStore<T>(cwd: string, fn: (store: GameStore) => Promise<T> | T): Promise<T> {
  const store = await GameStore.open(cwd);
  try {
    return await fn(store);
  } finally {
    await store.close();
  }
}

async function withInitializedStore<T>(cwd: string, fn: (store: GameStore) => Promise<T> | T): Promise<T> {
  return withStore(cwd, async (store) => {
    if (!store.isInitialized()) {
      throw new Error("IDEL RPG is not initialized. Call the initialize tool first.");
    }
    return fn(store);
  });
}

function getQuestOrThrow(store: GameStore, id: string): Quest {
  const quest = store.getQuest(id);
  if (!quest) {
    throw new Error(`Quest not found: ${id}`);
  }
  return quest;
}

function objectSchema(properties: Record<string, object> = {}, required: string[] = []) {
  return {
    type: "object" as const,
    properties,
    required,
    additionalProperties: false
  };
}

function toolResult(summary: string, data: unknown): CallToolResult {
  return {
    content: [
      {
        type: "text",
        text: `${summary}\n\n${JSON.stringify(data, null, 2)}`
      }
    ],
    structuredContent: isRecord(data) ? data : { value: data }
  };
}

function resourceJson(uri: string, data: unknown) {
  return {
    contents: [
      {
        uri,
        mimeType: "application/json",
        text: JSON.stringify(data, null, 2)
      }
    ]
  };
}

function formatReward(event: RewardEvent, profile: ProfileSnapshot): string {
  return [
    event.message,
    `Earned: ${event.heroXp} XP, ${event.tokens.join(", ")} token`,
    `Patchling gained ${event.companionXp.patchling ?? 0} XP`,
    `Hero reached Level ${profile.hero.level}`
  ].join("\n");
}

function formatProfile(profile: ProfileSnapshot): string {
  const companionLines = profile.companions.map((companion) => `- ${companion.name} Lv.${companion.level} (${companion.xp} XP)`);
  return [
    profile.hero.name,
    `Level: ${profile.hero.level}`,
    `XP: ${profile.hero.xp}`,
    `Completed quests: ${profile.hero.completedQuestCount}`,
    "Companions:",
    ...companionLines
  ].join("\n");
}

function readRequiredString(args: ToolArgs, key: string): string {
  const value = args[key];
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`Missing required argument: ${key}`);
  }
  return value.trim();
}

function readOptionalString(args: ToolArgs, key: string): string | undefined {
  const value = args[key];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function readString(args: ToolArgs, key: string, fallback: string): string {
  return readOptionalString(args, key) ?? fallback;
}

function readRequiredStringArray(args: ToolArgs, key: string): string[] {
  const value = args[key];
  if (!Array.isArray(value)) {
    throw new Error(`Missing required argument: ${key}`);
  }
  const strings = value.filter((entry): entry is string => typeof entry === "string" && entry.trim() !== "").map((entry) => entry.trim());
  if (strings.length === 0) {
    throw new Error(`Missing required argument: ${key}`);
  }
  return strings;
}

function readNumber(args: ToolArgs, key: string, fallback: number): number {
  const value = args[key];
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function readNullableNumber(args: ToolArgs, key: string): number | null {
  const value = args[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
