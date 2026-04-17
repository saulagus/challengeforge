import { describe, expect, it } from "vitest";

import { challengeToMarkdown } from "@/lib/export/markdown";
import { generateMockChallenge } from "@/lib/generator/mock-generator";

describe("challengeToMarkdown", () => {
  it("includes major sections", () => {
    const challenge = generateMockChallenge({
      category: "education",
      difficulty: "advanced",
      timebox: "weekend",
    });
    const md = challengeToMarkdown(challenge);
    expect(md).toContain("# ");
    expect(md).toContain("## MVP Checklist");
    expect(md).toContain("## Judging Rubric");
    expect(md).toContain("## Architecture Blueprint");
  });
});
