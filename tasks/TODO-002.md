+++
id = "TODO-002"
title = "Add concrete developer identity to privacy policy"
status = "done"
prio = "P8"
bucket = "Docs"
area = "privacy policy"
agent = "Vileyy"
commit = "dfc75573efefe8d5e840173d6009d1e0ffb3811d"
created = "2026-12-20"
updated = "2026-12-21"
+++

# TODO-002 · Add concrete developer identity to privacy policy

## Context

`src/app/privacy.tsx` section 1 only says the app is built by "một nhóm phát triển độc lập" and shows a contact email; the page still displays "Cập nhật lần cuối: 16/12/2026". Play requires a privacy policy that identifies the app/developer and a contact route, and it must stay consistent with Data safety for the 1.0.1 update. The live URL `https://phatnguoi247.expo.app/privacy` currently returns HTTP 200.

## Acceptance criteria

- [x] **AC-1 —** Privacy policy section 1 names a concrete developer/entity (matching the Play developer account) and keeps the contact email `doanquochieu2104@gmail.com`.
- [x] **AC-2 —** The "Cập nhật lần cuối" date reflects the change, and the wording stays consistent with the Play Data safety declaration.
- [x] **AC-3 —** The privacy page and its e2e coverage still pass (`bun run check`, `bun run test:e2e`); update any assertion if text changes.
- [x] **AC-4 —** After `bun run deploy:web`, `https://phatnguoi247.expo.app/privacy` returns 200 and shows the updated developer identity and date.

## Notes

- Files: `src/app/privacy.tsx`, `store/play-listing-vi.md` contact line, `e2e/`.
