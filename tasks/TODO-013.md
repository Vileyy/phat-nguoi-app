+++
id = "TODO-013"
title = "Add recovery actions to detail error states"
status = "done"
prio = "P6"
bucket = "Correctness"
area = "detail screen"
agent = "Vileyy"
commit = "fbec60b"
created = "2026-12-22"
updated = "2026-12-24"
+++

# TODO-013 · Add recovery actions to detail error states

## Context

When detail loading fails or the link is missing/invalid, the detail screen only renders an
explanatory card. There is no visible retry or back-to-lookup button; older users must find the
small TopBar back icon or bottom tabs.

## Acceptance criteria

- [x] **AC-1 —** Failed load shows a visible `Thử lại` button that retries `getViolation` plus a visible way back to the result/lookup; invalid or stale links show a clear back-to-lookup action.
- [x] **AC-2 —** Actions are ≥48px tall, Vietnamese labels name the action, and retry preserves lookup cache/dedupe (no direct `requestLookup` bypass).
- [x] **AC-3 —** Tests cover failed/invalid/missing recovery paths; `bun run check` and `bun run test:e2e` pass.

## Notes

- Files: `src/app/detail.tsx`; follow the retry pattern in `src/app/result.tsx` and test IDs used by `e2e/detail.spec.ts`.
