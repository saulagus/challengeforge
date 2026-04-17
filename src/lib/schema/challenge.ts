import { z } from "zod";

export const categories = [
  "ai",
  "fintech",
  "health",
  "education",
  "climate",
  "developer-tools",
] as const;

export const difficultyLevels = [
  "beginner",
  "intermediate",
  "advanced",
] as const;

export const timeboxes = ["24h", "48h", "weekend"] as const;

export const rubricItemSchema = z.object({
  criterion: z.string().min(1),
  weight: z.number().int().min(5).max(40),
  scoringGuidance: z.string().min(1),
});

export const challengeSchema = z.object({
  meta: z.object({
    schemaVersion: z.literal("1.0.0"),
    id: z.string().min(1),
    timestamp: z.string().datetime(),
    category: z.enum(categories),
    difficulty: z.enum(difficultyLevels),
    timebox: z.enum(timeboxes),
  }),
  problem: z.object({
    title: z.string().min(1),
    scenario: z.string().min(1),
    expectedUsers: z.array(z.string().min(1)).min(2),
  }),
  constraints: z.object({
    team: z.array(z.string().min(1)).min(2),
    budget: z.array(z.string().min(1)).min(2),
    technical: z.array(z.string().min(1)).min(3),
    compliance: z.array(z.string().min(1)).min(1),
  }),
  rubric: z.array(rubricItemSchema).length(4),
  mvpChecklist: z.array(z.string().min(1)).min(4),
  architectureBlueprint: z.object({
    components: z.array(z.string().min(1)).min(4),
    dataFlow: z.array(z.string().min(1)).min(4),
    keyIntegrations: z.array(z.string().min(1)).min(2),
  }),
  stretchGoals: z.array(z.string().min(1)).min(3),
});

export const challengeFilterSchema = z.object({
  category: z.enum(categories),
  difficulty: z.enum(difficultyLevels),
  timebox: z.enum(timeboxes),
});

export const sectionSchema = z.enum([
  "problem",
  "constraints",
  "rubric",
  "mvpChecklist",
  "architectureBlueprint",
  "stretchGoals",
]);

export const createChallengeRequestSchema = z.object({
  filters: challengeFilterSchema,
});

export const regenerateSectionRequestSchema = z.object({
  filters: challengeFilterSchema,
  section: sectionSchema,
  currentChallenge: challengeSchema,
});

/** LLM returns all challenge fields except meta; server attaches meta. */
export const llmChallengePayloadSchema = challengeSchema.omit({ meta: true });

export const generationSourceSchema = z.enum(["mock", "gemini", "mock-fallback"]);

export type Challenge = z.infer<typeof challengeSchema>;
export type ChallengeFilters = z.infer<typeof challengeFilterSchema>;
export type ChallengeSection = z.infer<typeof sectionSchema>;
export type LlmChallengePayload = z.infer<typeof llmChallengePayloadSchema>;
export type GenerationSource = z.infer<typeof generationSourceSchema>;
