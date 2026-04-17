import { NextResponse } from "next/server";

import {
  createFullChallenge,
  createRegeneratedSection,
} from "@/lib/generator/challenge-service";
import {
  createChallengeRequestSchema,
  regenerateSectionRequestSchema,
} from "@/lib/schema/challenge";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const payload = await request.json();
    const parsed = createChallengeRequestSchema.safeParse(payload);

    if (parsed.success) {
      const { challenge, generationSource, warning } = await createFullChallenge(
        parsed.data.filters,
      );
      return NextResponse.json({ challenge, generationSource, warning });
    }

    const regenerateParsed = regenerateSectionRequestSchema.safeParse(payload);
    if (regenerateParsed.success) {
      const { challenge, generationSource, warning } = await createRegeneratedSection(
        regenerateParsed.data.section,
        regenerateParsed.data.currentChallenge,
        regenerateParsed.data.filters,
      );
      return NextResponse.json({ challenge, generationSource, warning });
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
