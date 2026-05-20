import type { Difficulty, Quest } from "@idelrpg/core";

export interface CalculatedReward {
  heroXp: number;
  companionXp: Record<string, number>;
  tokens: string[];
}

export const DIFFICULTY_XP: Record<Difficulty, number> = {
  trivial: 30,
  small: 120,
  medium: 240,
  large: 500,
  epic: 800
};

export function calculateReward(quest: Quest): CalculatedReward {
  const heroXp = DIFFICULTY_XP[quest.difficulty];
  return {
    heroXp,
    companionXp: {
      patchling: Math.floor(heroXp / 3)
    },
    tokens: ["Local Green"]
  };
}
