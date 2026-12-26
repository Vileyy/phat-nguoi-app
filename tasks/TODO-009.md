+++
id = "TODO-009"
title = "Add quick summary to privacy policy screen"
status = "done"
prio = "P6"
bucket = "Cleanup"
area = "privacy screen"
agent = "Vileyy"
commit = "53ba9a3c14a3a5a40518c97e9875a8ad0226ef89"
created = "2026-12-22"
updated = "2026-12-26"
+++

# TODO-009 · Add quick summary to privacy policy screen

## Context

The privacy policy has ten long sections; older users need the key facts up front without reading
the whole page. The full sections must remain for legal completeness and consistency with Data
safety.

## Acceptance criteria

- [x] **AC-1 —** A summary card near the top states in three short Vietnamese bullets: only the entered plate and vehicle type are processed; no ads/tracking/selling; server keeps results 10 minutes / backup up to 24 hours and the phone keeps the last result up to 7 days.
- [x] **AC-2 —** All ten existing sections, contact email, updated date 20/12/2026 and official CSGT link remain intact with body text ≥16px and links ≥48px tall.
- [x] **AC-3 —** `bun run check` and `bun run test:e2e` pass; wording stays consistent with `store/play-data-safety.md`.

## Notes

- Files: `src/app/privacy.tsx`; check `test/play-data-safety.test.ts` and `e2e/privacy.spec.ts`.
