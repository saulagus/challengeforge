import {
  generateChallengeWithGemini,
  regenerateSectionWithGemini,
} from "@/lib/generator/gemini";
import {
  generateMockChallenge,
  regenerateSection as regenerateMockSection,
} from "@/lib/generator/mock-generator";
import type {
  Challenge,
  ChallengeFilters,
  ChallengeSection,
  GenerationSource,
} from "@/lib/schema/challenge";

export type GenerationResult = {
  challenge: Challenge;
  generationSource: GenerationSource;
  warning?: string;
};

function isProviderMode(): boolean {
  return process.env.GENERATOR_MODE === "provider";
}

function hasGeminiKey(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export async function createFullChallenge(filters: ChallengeFilters): Promise<GenerationResult> {
  if (!isProviderMode()) {
    return {
      challenge: generateMockChallenge(filters),
      generationSource: "mock",
    };
  }

  if (!hasGeminiKey()) {
    return {
      challenge: generateMockChallenge(filters),
      generationSource: "mock-fallback",
      warning:
        "GENERATOR_MODE is provider but GEMINI_API_KEY is missing. Using the mock generator.",
    };
  }

  try {
    const challenge = await generateChallengeWithGemini(filters);
    return { challenge, generationSource: "gemini" };
  } catch {
    return {
      challenge: generateMockChallenge(filters),
      generationSource: "mock-fallback",
      warning: "Gemini generation failed or returned invalid JSON. Using the mock generator.",
    };
  }
}

export async function createRegeneratedSection(
  section: ChallengeSection,
  current: Challenge,
  filters: ChallengeFilters,
): Promise<GenerationResult> {
  if (!isProviderMode()) {
    return {
      challenge: regenerateMockSection(section, current, filters),
      generationSource: "mock",
    };
  }

  if (!hasGeminiKey()) {
    return {
      challenge: regenerateMockSection(section, current, filters),
      generationSource: "mock-fallback",
      warning:
        "GENERATOR_MODE is provider but GEMINI_API_KEY is missing. Using the mock generator.",
    };
  }

  try {
    const challenge = await regenerateSectionWithGemini(section, current, filters);
    return { challenge, generationSource: "gemini" };
  } catch {
    return {
      challenge: regenerateMockSection(section, current, filters),
      generationSource: "mock-fallback",
      warning:
        "Gemini section regeneration failed or returned invalid JSON. Using the mock generator.",
    };
  }
}
