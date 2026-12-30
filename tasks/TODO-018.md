+++
id = "TODO-018"
title = "Verify penalty amounts against Nghị định 168/2024"
status = "wip"
prio = "P8"
bucket = "Correctness"
area = "fines data"
agent = "Vileyy"
commit = "WIP"
created = "2026-12-30"
updated = "2026-12-30"
+++

# TODO-018 · Verify penalty amounts against Nghị định 168/2024

## Context

AGENTS.md §13 item 2 requires verifying the fine table in `src/data/penalties.ts` against the
current Nghị định before each release. The app shows reference data and must never invent fines;
the 1.0.10 release did not include a documented source-checked pass.

## Acceptance criteria

- [ ] **AC-1 —** Cross-check every entry in `src/data/penalties.ts` (car / motorbike / electric
      motorbike groups, fine ranges, additional sanctions, licence-point deductions if present)
      against the official text of Nghị định 168/2024/NĐ-CP (and any current amending decree);
      record the source links and check date in the task notes.
- [ ] **AC-2 —** Fix any discrepancy (amount, behaviour wording, vehicle category) and add or
      update unit tests in `test/penalties.test.ts` to lock the corrected data.
- [ ] **AC-3 —** Fines/Info screens keep the reference-only disclaimer and official `.gov.vn`
      link; no invented amounts.
- [ ] **AC-4 —** `bun run check` and `bun run test:e2e` pass; checklist/docs note the
      verification date.

## Notes

- Files: `src/data/penalties.ts`, `src/app/(tabs)/fines.tsx`, `test/penalties.test.ts`.
- If an item is ambiguous in the decree, report it to the user before changing (legal accuracy).
- Use only official/primary sources (vanban.chinhphu.vn, csgt.bocongan.gov.vn, etc.).
