+++
id = "TODO-008"
title = "Compact the Info screen copy"
status = "wip"
prio = "P6"
bucket = "Cleanup"
area = "info screen"
agent = "Vileyy"
commit = "WIP"
created = "2026-12-22"
updated = "2026-12-25"
+++

# TODO-008 · Compact the Info screen copy

## Context

The Info screen has four text-heavy cards (sources, disclaimer, privacy) plus a clock duplicated
from Home. Older users need short, scannable copy; the legal disclaimer, official CSGT link,
privacy link and version string must stay.

## Acceptance criteria

- [ ] **AC-1 —** Each Info paragraph is shortened to at most two plain Vietnamese sentences with the same meaning; required independent-app disclaimer, official CSGT link, privacy link and version stay visible.
- [ ] **AC-2 —** Body text stays ≥16px, secondary text ≥14px, links remain ≥48px tall, and the version string stays in sync with `app.json`/`package.json`.
- [ ] **AC-3 —** `bun run check` and `bun run test:e2e` pass.

## Notes

- Files: `src/app/(tabs)/info.tsx`; keep `test/app-config.test.ts` and `e2e/ux.spec.ts` green.
- No legal content removed; only duplicated wording trimmed.
