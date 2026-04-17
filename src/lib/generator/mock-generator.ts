import {
  type Challenge,
  type ChallengeFilters,
  type ChallengeSection,
} from "@/lib/schema/challenge";

type CategoryContent = {
  noun: string;
  userGroup: string[];
  constraints: string[];
  compliance: string[];
  integrations: string[];
};

const categoryContent: Record<ChallengeFilters["category"], CategoryContent> = {
  ai: {
    noun: "AI assistant",
    userGroup: ["students", "mentors", "project reviewers"],
    constraints: [
      "Must run inference under 2 seconds for typical requests.",
      "Prompt and output logs must be redactable for demos.",
      "Fallback mode required when generation fails.",
    ],
    compliance: ["Clearly disclose generated content to users."],
    integrations: ["LLM provider API", "analytics event logging"],
  },
  fintech: {
    noun: "micro-finance planner",
    userGroup: ["first-time savers", "community lenders", "advisors"],
    constraints: [
      "No direct handling of real payment credentials.",
      "Transactions must be represented with a double-entry model.",
      "Critical calculations need deterministic tests.",
    ],
    compliance: ["Display clear risk and financial disclaimer language."],
    integrations: ["banking sandbox API", "email notification provider"],
  },
  health: {
    noun: "care coordination tool",
    userGroup: ["patients", "caregivers", "clinic coordinators"],
    constraints: [
      "Symptom inputs must stay local unless users explicitly submit.",
      "Every recommendation needs a human-review disclaimer.",
      "The MVP must support offline-safe data entry for 10 minutes.",
    ],
    compliance: ["Avoid diagnostic claims and provide escalation guidance."],
    integrations: ["calendar scheduling API", "secure form submissions"],
  },
  education: {
    noun: "learning sprint planner",
    userGroup: ["students", "teaching assistants", "career coaches"],
    constraints: [
      "Assignments should be generated with measurable outcomes.",
      "Progress updates must be viewable in a single dashboard.",
      "System should support at least 3 learning tracks in parallel.",
    ],
    compliance: ["Support age-appropriate language and moderation policies."],
    integrations: ["calendar reminders", "course content API"],
  },
  climate: {
    noun: "carbon action tracker",
    userGroup: ["households", "local organizers", "sustainability volunteers"],
    constraints: [
      "Impact estimates must show assumptions alongside values.",
      "Mobile-first flow should work on low-bandwidth networks.",
      "Data ingestion should tolerate delayed updates.",
    ],
    compliance: ["Cite methodology for all impact metrics shown."],
    integrations: ["public emissions dataset", "map/location API"],
  },
  "developer-tools": {
    noun: "developer workflow copilot",
    userGroup: ["engineering students", "hackathon teams", "maintainers"],
    constraints: [
      "No repository secrets should be captured in logs.",
      "CLI and web output must share one data contract.",
      "Startup flow should complete in under 60 seconds.",
    ],
    compliance: ["Include license and attribution guidance in generated output."],
    integrations: ["GitHub API", "project board automation endpoint"],
  },
};

const difficultyLens: Record<ChallengeFilters["difficulty"], string> = {
  beginner: "prioritize clarity and low setup overhead",
  intermediate: "balance ambition with realistic implementation depth",
  advanced: "handle edge cases and production-like trade-offs",
};

const timeboxFocus: Record<ChallengeFilters["timebox"], string> = {
  "24h": "a working demo and one clear success metric",
  "48h": "a polished MVP with basic instrumentation",
  weekend: "an end-to-end flow with one advanced feature",
};

function buildRubric(): Challenge["rubric"] {
  return [
    {
      criterion: "Problem-solution fit",
      weight: 30,
      scoringGuidance:
        "Measure how clearly the project addresses the target user pain point.",
    },
    {
      criterion: "Technical feasibility",
      weight: 25,
      scoringGuidance:
        "Evaluate whether architecture choices can be implemented within the timebox.",
    },
    {
      criterion: "Execution quality",
      weight: 25,
      scoringGuidance:
        "Assess reliability, UX clarity, and demonstration readiness.",
    },
    {
      criterion: "Impact and novelty",
      weight: 20,
      scoringGuidance:
        "Score practical usefulness and differentiation from common hackathon ideas.",
    },
  ];
}

export function generateMockChallenge(filters: ChallengeFilters): Challenge {
  const content = categoryContent[filters.category];
  const title = `${capitalize(filters.category)} ${capitalize(content.noun)} Sprint`;
  const timestamp = new Date().toISOString();

  return {
    meta: {
      schemaVersion: "1.0.0",
      id: crypto.randomUUID(),
      timestamp,
      ...filters,
    },
    problem: {
      title,
      scenario: `Build a ${content.noun} that helps ${content.userGroup[0]} and ${content.userGroup[1]} collaborate effectively. The challenge should ${difficultyLens[filters.difficulty]} and target ${timeboxFocus[filters.timebox]}.`,
      expectedUsers: content.userGroup,
    },
    constraints: {
      team: [
        "Team size: 3-5 members with at least one frontend and one backend role.",
        "Assign explicit ownership for product scope, implementation, and demo narrative.",
      ],
      budget: [
        "Use only free-tier services during the hackathon.",
        "Assume no paid infrastructure beyond standard student credits.",
      ],
      technical: content.constraints,
      compliance: content.compliance,
    },
    rubric: buildRubric(),
    mvpChecklist: [
      "Implement one complete user flow from input to outcome.",
      "Provide a clear value metric on the main dashboard.",
      "Include a fallback state for partial service failures.",
      "Prepare a 3-minute demo script with success criteria.",
    ],
    architectureBlueprint: {
      components: [
        "Web client for challenge interaction and visualization.",
        "API layer for business rules and section generation.",
        "Storage abstraction for session and export history.",
        "Validation module for schema-safe outputs.",
      ],
      dataFlow: [
        "User selects filters and submits generation request.",
        "API validates input and produces structured challenge payload.",
        "Client renders each section and supports section-level regeneration.",
        "User exports challenge to markdown and saves local history.",
      ],
      keyIntegrations: content.integrations,
    },
    stretchGoals: [
      "Add team role assignment recommendations based on challenge category.",
      "Generate a sprint issue template set from the MVP checklist.",
      "Introduce score simulation mode using rubric weights.",
    ],
  };
}

export function regenerateSection(
  section: ChallengeSection,
  challenge: Challenge,
  filters: ChallengeFilters,
): Challenge {
  const fresh = generateMockChallenge(filters);
  return {
    ...challenge,
    meta: {
      ...challenge.meta,
      timestamp: fresh.meta.timestamp,
    },
    [section]: fresh[section],
  };
}

function capitalize(value: string): string {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
