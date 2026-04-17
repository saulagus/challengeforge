import { GoogleGenerativeAI } from "@google/generative-ai";

import {
  challengeSchema,
  llmChallengePayloadSchema,
  type Challenge,
  type ChallengeFilters,
  type ChallengeSection,
} from "@/lib/schema/challenge";

const DEFAULT_MODEL = "gemini-2.0-flash";

function getModelName(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

function parseJsonFromText(raw: string): unknown {
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fence?.[1]) {
      return JSON.parse(fence[1].trim()) as unknown;
    }
    throw new Error("Response was not valid JSON.");
  }
}

async function generateJson(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: getModelName(),
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.85,
    },
  });

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  if (!text) {
    throw new Error("Empty model response.");
  }
  return text;
}

export function buildChallengeFromLlmPayload(
  payload: unknown,
  filters: ChallengeFilters,
): Challenge {
  const body = llmChallengePayloadSchema.parse(payload);
  return challengeSchema.parse({
    ...body,
    meta: {
      schemaVersion: "1.0.0",
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      ...filters,
    },
  });
}

export async function generateChallengeWithGemini(
  filters: ChallengeFilters,
): Promise<Challenge> {
  const prompt = buildFullChallengePrompt(filters);
  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const text = await generateJson(
        attempt === 0
          ? prompt
          : `${prompt}\n\nYour previous JSON failed validation. Return ONLY one JSON object that matches the schema exactly. No markdown, no commentary.`,
      );
      const parsed = parseJsonFromText(text);
      return buildChallengeFromLlmPayload(parsed, filters);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Gemini generation failed.");
}

export async function regenerateSectionWithGemini(
  section: ChallengeSection,
  current: Challenge,
  filters: ChallengeFilters,
): Promise<Challenge> {
  const prompt = buildSectionPrompt(section, current, filters);
  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const text = await generateJson(
        attempt === 0
          ? prompt
          : `${prompt}\n\nYour previous JSON failed validation. Return ONLY one JSON object with a single top-level key "${section}" matching the schema. No markdown.`,
      );
      const parsed = parseJsonFromText(text);
      return mergeSection(current, section, parsed, filters);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Gemini section regeneration failed.");
}

function mergeSection(
  current: Challenge,
  section: ChallengeSection,
  parsed: unknown,
  filters: ChallengeFilters,
): Challenge {
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("Section payload must be an object.");
  }
  const record = parsed as Record<string, unknown>;
  if (!(section in record)) {
    throw new Error(`Missing top-level key "${section}".`);
  }

  const shape = challengeSchema.shape[section];
  const nextValue = shape.parse(record[section]);

  return challengeSchema.parse({
    ...current,
    [section]: nextValue,
    meta: {
      ...current.meta,
      timestamp: new Date().toISOString(),
      category: filters.category,
      difficulty: filters.difficulty,
      timebox: filters.timebox,
    },
  });
}

function buildFullChallengePrompt(filters: ChallengeFilters): string {
  return `You are ChallengeForge, a hackathon practice tool for students.

Generate ONE hackathon challenge as JSON with this exact top-level shape (do NOT include a "meta" field; the server adds it):
{
  "problem": { "title": string, "scenario": string, "expectedUsers": string[] (min 2) },
  "constraints": {
    "team": string[] (min 2),
    "budget": string[] (min 2),
    "technical": string[] (min 3),
    "compliance": string[] (min 1)
  },
  "rubric": array of EXACTLY 4 objects: { "criterion": string, "weight": integer 5-40, "scoringGuidance": string },
  "mvpChecklist": string[] (min 4),
  "architectureBlueprint": {
    "components": string[] (min 4),
    "dataFlow": string[] (min 4),
    "keyIntegrations": string[] (min 2)
  },
  "stretchGoals": string[] (min 3)
}

Rules:
- Category: ${filters.category}. Difficulty: ${filters.difficulty}. Timebox: ${filters.timebox}.
- Make the scenario specific and realistic for students, not generic brainstorming.
- Constraints must force real trade-offs (time, scope, infra, privacy, compliance as appropriate).
- Rubric weights are integers between 5 and 40 each; use exactly 4 criteria.
- MVP checklist items must be demo-ready within the timebox.
- Architecture blueprint should be simple and deployable, not overengineered.

Return ONLY valid JSON.`;
}

function buildSectionPrompt(
  section: ChallengeSection,
  current: Challenge,
  filters: ChallengeFilters,
): string {
  const currentJson = JSON.stringify(current, null, 2);
  return `You are ChallengeForge. The student is editing ONE section of an existing challenge.

Current challenge JSON (read for context only):
${currentJson}

Regenerate ONLY the "${section}" section so it fits:
- category: ${filters.category}
- difficulty: ${filters.difficulty}
- timebox: ${filters.timebox}

Return JSON with EXACTLY one top-level key "${section}" and a value that matches the schema for that field in the original challenge shape.

Return ONLY valid JSON.`;
}
