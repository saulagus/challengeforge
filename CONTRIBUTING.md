# Contributing

Thanks for your interest in improving ChallengeForge.

## Local Setup

1. Install dependencies: `npm install`
2. Start dev server: `npm run dev`
3. Run lint before submitting: `npm run lint`

## Development Guidelines

- Keep changes scoped and focused.
- Maintain the shared data contract in `src/lib/schema/challenge.ts`.
- Prefer pure functions in `src/lib/` and keep UI logic in `src/components/`.
- Add or update tests for behavior changes.

## Pull Requests

- Use clear commit messages (conventional style preferred).
- Include a short summary and test plan.
- Add screenshots when UI changes are visible.
