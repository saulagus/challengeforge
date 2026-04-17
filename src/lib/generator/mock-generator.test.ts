import { describe, expect, it } from "vitest";

import { generateMockChallenge, regenerateSection } from "@/lib/generator/mock-generator";
import { challengeSchema } from "@/lib/schema/challenge";

describe("mock-generator", () => {
  it("produces a challenge that passes schema validation", () => {
    const challenge = generateMockChallenge({
      category: "ai",
      difficulty: "beginner",
      timebox: "24h",
    });
    const parsed = challengeSchema.safeParse(challenge);
    expect(parsed.success).toBe(true);
  });

  it("regenerates a single section while preserving meta id", () => {
    const original = generateMockChallenge({
      category: "fintech",
      difficulty: "intermediate",
      timebox: "48h",
    });
    const id = original.meta.id;
    const next = regenerateSection("stretchGoals", original, {
      category: "fintech",
      difficulty: "intermediate",
      timebox: "48h",
    });
    expect(next.meta.id).toBe(id);
    expect(challengeSchema.safeParse(next).success).toBe(true);
  });
});
