+++
id = "TODO-011"
title = "Tidy violation cards and status text"
status = "done"
prio = "P6"
bucket = "Cleanup"
area = "result screen"
agent = "Vileyy"
commit = "2a3a516"
created = "2026-12-22"
updated = "2026-12-28"
+++

# TODO-011 · Tidy violation cards and status text

## Context

Each violation card repeats a source label, and several result metadata/status texts (time,
location, loading, stale notice, sources) are 13px, below the 14px secondary-text floor. The
result screen should be easier to scan while keeping every violation card fully tappable.

## Acceptance criteria

- [x] **AC-1 —** Violation cards show time, behavior, location and a clear `Chi tiết` affordance; the repeated source line is removed from cards (source label remains available on detail).
- [x] **AC-2 —** Result secondary/status text (loading, stale notice, source list, card metadata) is ≥14px with readable line height; the legal/reference note, official CSGT link and `Nguồn:` line on the result screen stay intact; stale/offline wording and retry behavior stay unchanged.
- [x] **AC-3 —** `bun run check` and `bun run test:e2e` pass (result, offline, detail and UX specs).

## Notes

- Files: `src/components/violation-card.tsx`, `src/app/result.tsx`; detail still displays `sourceLabel`.
