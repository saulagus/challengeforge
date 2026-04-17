# CLI Roadmap

The web app is the primary MVP. A CLI can be added without rewriting generation logic by reusing `src/lib/generator` and `src/lib/schema`.

## Planned Commands

- `challengeforge generate --category ai --difficulty beginner --timebox 24h`
- `challengeforge list-categories`
- `challengeforge export --format md --out challenge.md`

## Implementation Notes

- Move shared generation entrypoint into a runtime-neutral module.
- Keep output contract identical to web API response schema.
- Reuse markdown formatter from `src/lib/export/markdown.ts`.
