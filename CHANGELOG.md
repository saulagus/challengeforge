# Changelog

All notable changes to this project are documented in this file.

## [0.2.0] - 2026-04-17

### Added

- Google Gemini provider path when `GENERATOR_MODE=provider` and `GEMINI_API_KEY` are set, with mock fallback and optional `warning` in API responses.
- `challenge-service` orchestration layer and `gemini` generator module.
- Vitest unit tests for mock generator and markdown export.
- Playwright smoke test and GitHub Actions CI workflow (lint, test, build, e2e).
- `turbopack.root` in `next.config.ts` to avoid wrong workspace root when multiple lockfiles exist.

### Changed

- README expanded with “Why not ChatGPT”, Gemini setup, scripts, and architecture.
- UI shows an amber notice when generation falls back to mock from provider mode.

## [0.1.0] - 2026-04-17

### Added
- Initial Next.js app scaffold for ChallengeForge.
- Mock-based challenge generation API with schema validation.
- Interactive UI for filtering, generation, and section-level regeneration.
- Markdown copy/export and local history persistence.
- Project documentation and contributor setup files.
