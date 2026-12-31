+++
id = "TODO-019"
title = "Add verified legal-update notice for new/amended traffic regulations"
status = "done"
prio = "P4"
bucket = "Architecture"
area = "info/fines data"
agent = "Vileyy"
commit = "4606c59"
created = "2026-12-31"
updated = "2026-12-31"
+++

# TODO-019 · Add verified legal-update notice for new/amended traffic regulations

## Context

The app only shows a static penalty table (`src/data/penalties.ts`, Nghị định 168/2024/NĐ-CP)
with the note "Mức phạt có thể thay đổi theo quy định mới"; there is no place that tells users
about a new or amended regulation and its effective date. Users asked whether the app warns
them when rules change, and agreed to automatic local reminders on the device (no server or
remote push). Legal content must stay reference-only and come from official sources; never
show an unverified claim (e.g. a rumoured tax/penalty change) as fact.

## Acceptance criteria

- [x] **AC-1 —** A visible in-app "Quy định mới" notice on Info lists verified traffic
      regulation updates with name, effective date and an official Government source link;
      data lives in one versioned module with a unit test locking the fields.
- [x] **AC-2 —** Only official primary sources are accepted; when there is no verified update
      the section is hidden — no invented amounts, dates or taxes.
- [x] **AC-3 —** Elderly UX rules hold (text size, 44px tap target, contrast, plain Vietnamese)
      and `e2e/` covers the visible notice plus its official link.
- [x] **AC-4 —** Native app schedules one local notification at 08:00 Vietnam time on each
      upcoming verified effective date, cancels stale schedules, asks notification permission
      only when there is something to schedule, and skips web; unit tests cover scheduling.

## Notes

- Out of scope unless the user explicitly asks: remote push / server feed, and tax or
  non-traffic legal content (the app covers traffic fines only).
- Existing references: `src/app/(tabs)/info.tsx`, `src/app/(tabs)/fines.tsx`,
  `src/data/penalties.ts`, `src/constants/links.ts` (official portal).

## Resolution

- Merged in #33 (`4606c59`). `src/data/regulation-updates.ts` holds Nghị định 168/2024/NĐ-CP
  (01/01/2025) and 238/2026/NĐ-CP (15/08/2026) with `vanban.chinhphu.vn` links; Info card
  renders them, and `syncRegulationNotifications` schedules local reminders on native.
- Verified with `bun run check` (82 unit tests), `bun run test:e2e` (49 passed),
  `bunx expo-doctor` (20/20). Native reminder delivery still needs a real-device smoke test
  once a future-dated verified update is added.
