+++
id = "TODO-010"
title = "Make hotline call action explicit on violation detail"
status = "done"
prio = "P6"
bucket = "Correctness"
area = "detail screen"
agent = "Vileyy"
commit = "020b22e"
created = "2026-12-22"
updated = "2026-12-27"
+++

# TODO-010 · Make hotline call action explicit on violation detail

## Context

On the detail screen the hotline is rendered as a tappable `InfoRow` with a small open icon. It
looks like static information, so older users may not realise they can tap to call.

## Acceptance criteria

- [x] **AC-1 —** When a hotline exists, show a prominent call button with phone icon and clear label such as `Gọi 0274 3822 309`, accessible role/label, keeping the hotline note; pressing it still opens `tel:` with spaces removed.
- [x] **AC-2 —** When hotline is empty no call control is rendered; other info rows stay unchanged.
- [x] **AC-3 —** E2E detail test covers the visible call button and `tel:` action (stubbing external open if needed); `bun run check`, `bun run test:e2e` and UX gate pass.

## Notes

- Files: `src/app/detail.tsx`, `e2e/detail.spec.ts`; do not weaken the ≥48px tap target.
- Open the dialer with `Linking.openURL('tel:...')`; do not add the `CALL_PHONE` permission or any new manifest permission.
