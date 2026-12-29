+++
id = "TODO-012"
title = "Improve fines screen readability"
status = "done"
prio = "P6"
bucket = "Cleanup"
area = "fines screen"
agent = "Vileyy"
commit = "dca0b692762be85cd2f1321545c340b756e91c13"
created = "2026-12-22"
updated = "2026-12-29"
+++

# TODO-012 · Improve fines screen readability

## Context

On the fines screen the most important value (the fine amount) is in a 14px chip, extra notes are
13px, and vehicle tabs use 15px labels with 44px height. Older users scan for amounts first, so
those values should be larger and easier to tap.

## Acceptance criteria

- [x] **AC-1 —** Fine amount text is ≥16px and bold; extra notes are ≥14px; vehicle tab labels are ≥16px and each tab is ≥48px tall.
- [x] **AC-2 —** Layout stays single column with no horizontal overflow at 320px; existing fines testIDs and links remain.
- [x] **AC-3 —** `bun run check` and `bun run test:e2e` pass.

## Notes

- Files: `src/app/(tabs)/fines.tsx`; keep the government-decree link and `PENALTY_SOURCE` text; do not change penalty amounts or data.
