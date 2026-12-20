+++
id = "TODO-005"
title = "Refresh Play screenshots for version 1.0.1"
status = "open"
prio = "P6"
bucket = "Docs"
area = "store listing"
agent = ""
commit = ""
created = "2026-12-20"
updated = "2026-12-20"
+++

# TODO-005 · Refresh Play screenshots for version 1.0.1

## Context

App metadata and the info screen were bumped to 1.0.1 (`app.json`, `package.json`, `src/app/(tabs)/info.tsx`), but `store/screenshots/05-gioi-thieu.png` still shows "Phiên bản 1.0.0". Store assets should match the submitted build so the listing is accurate.

## Acceptance criteria

- [ ] **AC-1 —** Store screenshots are regenerated with `node scripts/capture-screenshots.mjs` so `05-gioi-thieu.png` shows "Phiên bản 1.0.1" while all five screens remain accurate.
- [ ] **AC-2 —** Screenshots keep Play requirements (portrait 1080×1920, readable text, no stale version strings or debug UI verified by inspection/OCR).
- [ ] **AC-3 —** Updated screenshot(s) are uploaded to the Play Console store listing for the 1.0.1 release; no old "Phiên bản 1.0.0" asset remains in `store/screenshots/`.

## Notes

- Files: `store/screenshots/*.png`, `scripts/capture-screenshots.mjs`; app must be running via `bun run web` as the script expects.
