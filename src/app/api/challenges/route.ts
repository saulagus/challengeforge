import { NextResponse } from "next/server";

import {
  createChallengeRequestSchema,
  regenerateSectionRequestSchema,
} from "@/lib/schema/challenge";
import {
  generateMockChallenge,
  regenerateSection,
} from "@/lib/generator/mock-generator";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const payload = await request.json();
    const parsed = createChallengeRequestSchema.safeParse(payload);

    if (parsed.success) {
      const challenge = generateMockChallenge(parsed.data.filters);
      return NextResponse.json({ challenge });
    }

    const regenerateParsed = regenerateSectionRequestSchema.safeParse(payload);
    if (regenerateParsed.success) {
      const challenge = regenerateSection(
        regenerateParsed.data.section,
        regenerateParsed.data.currentChallenge,
        regenerateParsed.data.filters,
      );
      return NextResponse.json({ challenge });
    }

    return NextResponse.json(
      {
        error: {
          code: "BAD_REQUEST",
          message: "Payload is invalid for generation or section regeneration.",
          details: parsed.error?.issues ?? [],
        },
      },
      { status: 400 },
    );
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "INTERNAL_ERROR",
          message: "Unexpected error while generating challenge.",
        },
      },
      { status: 500 },
    );
  }
}
