# ChallengeForge

ChallengeForge helps students practice for hackathons by generating realistic project prompts with:

- practical constraints
- judging rubrics
- MVP checklists
- architecture blueprints
- stretch goals

**Default mode is `mock`** (no API key). Set `GENERATOR_MODE=provider` and add a **Google Gemini** API key to get varied, model-generated challenges that still must pass the same Zod schema (with automatic fallback to mock if the provider fails).

## Why not just use ChatGPT?

Chat is great for one-off brainstorming. ChallengeForge is built for a **repeatable practice loop**:

- **Fixed JSON shape** every time, so you can compare runs, export markdown, and render a consistent UI.
- **Filters** (category, difficulty, timebox) are wired into generation, not buried in a long chat prompt.
- **Regenerate one section** without rewriting the whole challenge or re-pasting context.
- **Local history** and **markdown export** for sharing or archiving practice sessions.
- **API boundary** (`POST /api/challenges`) so the same contract can power a CLI or other clients later.

The model is a **provider**; the product is **structure, validation, and workflow**.

## Why This Exists

Most hackathon practice tools stop at idea generation. ChallengeForge adds execution context so you can immediately start building and evaluating your concept.

## Features

- Category, difficulty, and timebox filters
- Structured challenge generation (Zod-validated)
- Optional **Google Gemini** generation when `GENERATOR_MODE=provider` and `GEMINI_API_KEY` are set
- **Mock fallback** with an on-screen notice if the provider is missing, misconfigured, or returns invalid JSON
- Section-level regeneration
- Collapsible “hints” sections (MVP checklist, architecture blueprint, stretch goals)
- Theme switcher (cyan / purple / dark) with persistence in `localStorage`
- Local history persistence in browser storage
- Markdown copy and export
- **Vitest** unit tests and **Playwright** smoke test; **GitHub Actions** CI (`lint`, `test`, `build`, `test:e2e`)

## Tech Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Zod runtime validation
- Google Gemini (`@google/generative-ai`) when provider mode is enabled

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Optional: Gemini provider mode

1. Create `.env.local` from the example file.
2. Set `GENERATOR_MODE=provider` and `GEMINI_API_KEY` (from [Google AI Studio](https://aistudio.google.com/)).
3. Optionally set `GEMINI_MODEL` (default: `gemini-2.0-flash`).

```bash
cp .env.example .env.local
```

## Scripts

- `npm run dev`: start local development server
- `npm run build`: production build
- `npm run start`: run production server
- `npm run lint`: lint project files
- `npm run test`: run Vitest unit tests
- `npm run test:watch`: Vitest watch mode
- `npm run test:e2e`: Playwright tests (starts dev or build+start; set `CI=true` in CI for production-like server)

## Architecture

```text
src/
  app/
    api/challenges/route.ts     # generation + section regeneration
    page.tsx                    # entry page
  components/
    challengeforge-app.tsx      # UI + local state
  lib/
    export/markdown.ts          # markdown formatter
    generator/
      mock-generator.ts         # deterministic mock
      gemini.ts                 # Gemini JSON generation + section merge
      challenge-service.ts      # mock vs provider + fallback
    schema/challenge.ts         # Zod schemas + types
    storage/history.ts          # localStorage helpers
```

## Roadmap

- Judge self-check (score a short write-up against the rubric)
- Sprint / GitHub-issue export from MVP checklist
- Lightweight CLI reusing the same generator contract
- More curated samples under `samples/`

## License

MIT
