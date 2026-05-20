import { describe, expect, it } from "vitest";
import { applyValidationResult, claimQuest, createQuest, markQuestValidating, startQuest } from "../src";

describe("quest lifecycle", () => {
  it("moves through the happy path", () => {
    const created = createQuest({
      title: "First Green",
      type: "bug_hunt",
      doneCriteria: ["Validation passes"],
      validationCommand: "echo ok"
    });

    const active = startQuest(created);
    const validating = markQuestValidating(active);
    const validated = applyValidationResult(validating, true);
    const claimed = claimQuest(validated);

    expect(created.status).toBe("created");
    expect(active.status).toBe("active");
    expect(validating.status).toBe("validating");
    expect(validated.status).toBe("validated");
    expect(claimed.status).toBe("claimed");
  });

  it("blocks invalid transitions", () => {
    const created = createQuest({
      title: "No Shortcut",
      type: "bug_hunt",
      doneCriteria: ["Validation passes"],
      validationCommand: "echo ok"
    });

    expect(() => claimQuest(created)).toThrow("needs a passing validation");
    expect(() => markQuestValidating(created)).toThrow("Only active quests");
  });

  it("returns active after failed validation", () => {
    const active = startQuest(
      createQuest({
        title: "Try Again",
        type: "bug_hunt",
        doneCriteria: ["Validation passes"],
        validationCommand: "exit 1"
      })
    );

    expect(applyValidationResult(markQuestValidating(active), false).status).toBe("active");
  });
});
