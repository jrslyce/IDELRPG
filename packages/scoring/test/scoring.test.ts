import { describe, expect, it } from "vitest";
import { createQuest } from "@idelrpg/core";
import { calculateReward } from "../src";

describe("scoring", () => {
  it("awards small quest XP and Local Green", () => {
    const quest = createQuest({
      title: "First Green",
      type: "bug_hunt",
      doneCriteria: ["Validation passes"],
      validationCommand: "echo ok"
    });

    const reward = calculateReward(quest);

    expect(reward.heroXp).toBe(120);
    expect(reward.companionXp.patchling).toBe(40);
    expect(reward.tokens).toEqual(["Local Green"]);
  });
});
