import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { runCli } from "../src";

describe("idelrpg cli", () => {
  it("runs the first playable loop", async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), "idelrpg-"));
    const output = createIo();
    try {
      await expect(runCli(["node", "idelrpg", "init"], { cwd, io: output.io })).resolves.toBe(0);
      await expect(
        runCli(
          [
            "node",
            "idelrpg",
            "quest",
            "create",
            "--title",
            "First Green",
            "--type",
            "bug_hunt",
            "--done",
            "Validation passes",
            "--validation",
            "echo ok"
          ],
          { cwd, io: output.io }
        )
      ).resolves.toBe(0);

      const questId = output.stdout.match(/ID: (quest_[a-f0-9-]+)/)?.[1];
      expect(questId).toBeTruthy();

      await expect(runCli(["node", "idelrpg", "quest", "start", questId!], { cwd, io: output.io })).resolves.toBe(0);
      await expect(runCli(["node", "idelrpg", "validate"], { cwd, io: output.io })).resolves.toBe(0);
      await expect(runCli(["node", "idelrpg", "claim"], { cwd, io: output.io })).resolves.toBe(0);
      await expect(runCli(["node", "idelrpg", "profile"], { cwd, io: output.io })).resolves.toBe(0);

      expect(output.stdout).toContain("Quest complete: First Green");
      expect(output.stdout).toContain("Earned: 120 XP, Local Green token");
      expect(output.stdout).toContain("Patchling gained 40 XP");
      expect(output.stdout).toContain("Level: 2");
      expect(output.stdout).toContain("Completed quests: 1");
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  });

  it("blocks claim before passing validation and prevents duplicate claims", async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), "idelrpg-"));
    const output = createIo();
    try {
      await runCli(["node", "idelrpg", "init"], { cwd, io: output.io });
      await runCli(
        [
          "node",
          "idelrpg",
          "quest",
          "create",
          "--title",
          "Gate Check",
          "--type",
          "bug_hunt",
          "--done",
          "Validation passes",
          "--validation",
          "echo ok"
        ],
        { cwd, io: output.io }
      );
      const questId = output.stdout.match(/ID: (quest_[a-f0-9-]+)/)?.[1];
      await runCli(["node", "idelrpg", "quest", "start", questId!], { cwd, io: output.io });

      await expect(runCli(["node", "idelrpg", "claim"], { cwd, io: output.io })).resolves.toBe(1);
      expect(output.stderr).toContain("needs a passing validation");

      await runCli(["node", "idelrpg", "validate"], { cwd, io: output.io });
      await expect(runCli(["node", "idelrpg", "claim"], { cwd, io: output.io })).resolves.toBe(0);
      await expect(runCli(["node", "idelrpg", "claim"], { cwd, io: output.io })).resolves.toBe(1);
      expect(output.stderr).toContain("No validated quest is ready to claim");
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  });

  it("records failed validation and blocks reward claim", async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), "idelrpg-"));
    const output = createIo();
    try {
      await runCli(["node", "idelrpg", "init"], { cwd, io: output.io });
      await runCli(
        [
          "node",
          "idelrpg",
          "quest",
          "create",
          "--title",
          "Red Gate",
          "--type",
          "bug_hunt",
          "--done",
          "Validation passes",
          "--validation",
          "exit 1"
        ],
        { cwd, io: output.io }
      );
      const questId = output.stdout.match(/ID: (quest_[a-f0-9-]+)/)?.[1];
      await runCli(["node", "idelrpg", "quest", "start", questId!], { cwd, io: output.io });
      await expect(runCli(["node", "idelrpg", "validate"], { cwd, io: output.io })).resolves.toBe(0);
      await expect(runCli(["node", "idelrpg", "claim"], { cwd, io: output.io })).resolves.toBe(1);

      expect(output.stderr).toContain("Validation failed");
      expect(output.stderr).toContain("needs a passing validation");
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  });
});

function createIo() {
  const state = {
    stdout: "",
    stderr: "",
    io: {
      stdout(message: string) {
        state.stdout += message;
      },
      stderr(message: string) {
        state.stderr += message;
      }
    }
  };
  return state;
}
