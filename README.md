# ChallengeForge

ChallengeForge helps students practice for hackathons by generating realistic project prompts with:
- practical constraints
- judging rubrics
- MVP checklists
- architecture blueprints
- stretch goals

This MVP runs in `mock` mode (no API key needed), while keeping a provider-ready architecture for future OpenAI/Anthropic integration.

## Why This Exists

Most hackathon practice tools stop at idea generation. ChallengeForge adds execution context so you can immediately start building and evaluating your concept.

## Features

- Category, difficulty, and timebox filters
- Structured challenge generation contract
- Section-level regeneration (problem, constraints, rubric, checklist, blueprint, stretch goals)
- Local history persistence in browser storage
- Markdown copy and export

## Tech Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Zod runtime validation

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev`: start local development server
- `npm run build`: production build
- `npm run start`: run production server
- `npm run lint`: lint project files

## Architecture

```text
src/
  app/
    api/challenges/route.ts     # generation + section regeneration endpoint
    page.tsx                    # entry page
  components/
    challengeforge-app.tsx      # UI + local state orchestration
  lib/
    export/markdown.ts          # markdown formatter
    generator/mock-generator.ts # deterministic mock generation logic
    schema/challenge.ts         # zod schemas + TS types
    storage/history.ts          # localStorage helpers
```

## Environment

Copy `.env.example` to `.env.local` when you are ready to switch from mock mode:

```bash
cp .env.example .env.local
```

## Roadmap

- Add provider-backed generation adapter (`GENERATOR_MODE=provider`)
- Add lightweight CLI using shared generator core
- Add score simulation mode using rubric weights
- Add curated sample library in `samples/`

## License

MIT
