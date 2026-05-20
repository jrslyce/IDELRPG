import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { describe, expect, it } from "vitest";
import { createIdelRpgMcpServer } from "../src/server";

describe("IDEL RPG MCP server", () => {
  it("exposes the quest loop over MCP tools and resources", async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), "idelrpg-mcp-"));
    const server = createIdelRpgMcpServer({ cwd });
    const client = new Client({ name: "idelrpg-test", version: "0.1.0" });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

    try {
      await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

      const tools = await client.listTools();
      expect(tools.tools.map((tool) => tool.name)).toContain("create_quest");

      await client.callTool({ name: "initialize", arguments: { name: "Tester" } });
      const created = await client.callTool({
        name: "create_quest",
        arguments: {
          title: "MCP Green",
          type: "bug_hunt",
          doneCriteria: ["Validation passes"],
          validationCommand: "pnpm test"
        }
      });
      const questId = String(created.structuredContent?.id);
      expect(questId).toMatch(/^quest_/);

      await client.callTool({ name: "start_quest", arguments: { questId } });
      await client.callTool({
        name: "submit_validation_result",
        arguments: {
          questId,
          command: "pnpm test",
          status: "passed",
          exitCode: 0,
          durationMs: 42
        }
      });
      const claimed = await client.callTool({ name: "claim_reward", arguments: { questId } });
      expect(claimed.content[0]?.type).toBe("text");
      expect(claimed.content[0]?.type === "text" ? claimed.content[0].text : "").toContain("Quest complete: MCP Green");

      const profile = await client.readResource({ uri: "idelrpg://profile" });
      expect(profile.contents[0]?.text).toContain("\"completedQuestCount\": 1");
    } finally {
      await client.close();
      await server.close();
      await rm(cwd, { recursive: true, force: true });
    }
  });
});
