+++
id = "TODO-007"
title = "Make layout responsive on small phones and tablets"
status = "done"
prio = "P7"
bucket = "Correctness"
area = "responsive layout"
agent = "Vileyy"
commit = "af140fe5707c522cb6c247b7f1dbef7d5b69e537"
created = "2026-12-22"
updated = "2026-12-23"
+++

# TODO-007 · Make layout responsive on small phones and tablets

## Context

`e2e/ux.spec.ts` only checks 320px horizontal overflow on `/`, `/fines` and `/info`; result, detail
and privacy have no narrow-screen coverage and large screens/tablets are untested. `Screen` caps
content at `MaxContentWidth` (520px), but badges, hotlines, source links, TopBar and bottom nav
still need verification on small and large viewports.

## Acceptance criteria

- [x] **AC-1 —** E2E tests cover all five screens at 320×640 and a tablet viewport (768×1024): no horizontal overflow, key content visible and interactive controls ≥44×44.
- [x] **AC-2 —** Any overflow/clipping found is fixed without shrinking body text below 16px or tap targets below 44px; tablet content stays centered within `MaxContentWidth`.
- [x] **AC-3 —** `bun run check` and `bun run test:e2e` pass.

## Notes

- Files: `src/components/screen.tsx`, `src/components/top-bar.tsx`, `src/components/bottom-nav.tsx`, screens, `e2e/ux.spec.ts` or a new responsive spec.
- Keep existing UX rules from `AGENTS.md` §5; do not rely on `hitSlop`.
