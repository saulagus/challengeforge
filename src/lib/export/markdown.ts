import type { Challenge } from "@/lib/schema/challenge";

export function challengeToMarkdown(challenge: Challenge): string {
  const rubricRows = challenge.rubric
    .map(
      (item) =>
        `- **${item.criterion} (${item.weight}%)**: ${item.scoringGuidance}`,
    )
    .join("\n");

  return [
    `# ${challenge.problem.title}`,
    "",
    "## Metadata",
    `- Category: ${challenge.meta.category}`,
    `- Difficulty: ${challenge.meta.difficulty}`,
    `- Timebox: ${challenge.meta.timebox}`,
    `- Generated At: ${challenge.meta.timestamp}`,
    "",
    "## Problem",
    challenge.problem.scenario,
    "",
    "### Expected Users",
    ...challenge.problem.expectedUsers.map((user) => `- ${user}`),
    "",
    "## Constraints",
    "### Team",
    ...challenge.constraints.team.map((item) => `- ${item}`),
    "",
    "### Budget",
    ...challenge.constraints.budget.map((item) => `- ${item}`),
    "",
    "### Technical",
    ...challenge.constraints.technical.map((item) => `- ${item}`),
    "",
    "### Compliance",
    ...challenge.constraints.compliance.map((item) => `- ${item}`),
    "",
    "## Judging Rubric",
    rubricRows,
    "",
    "## MVP Checklist",
    ...challenge.mvpChecklist.map((item) => `- [ ] ${item}`),
    "",
    "## Architecture Blueprint",
    "### Components",
    ...challenge.architectureBlueprint.components.map((item) => `- ${item}`),
    "",
    "### Data Flow",
    ...challenge.architectureBlueprint.dataFlow.map((item) => `- ${item}`),
    "",
    "### Key Integrations",
    ...challenge.architectureBlueprint.keyIntegrations.map((item) => `- ${item}`),
    "",
    "## Stretch Goals",
    ...challenge.stretchGoals.map((goal) => `- ${goal}`),
  ].join("\n");
}
