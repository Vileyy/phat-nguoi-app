+++
id = "TODO-005"
title = "Refresh Play screenshots for version 1.0.2"
status = "done"
prio = "P6"
bucket = "Docs"
area = "store listing"
agent = "Vileyy"
commit = "c7310c2"
created = "2026-12-20"
updated = "2026-12-22"
+++

# TODO-005 · Refresh Play screenshots for version 1.0.2

## Context

App metadata, the info screen and the screenshot frame copy were updated for 1.0.2, but `store/screenshots/*.png` still come from 1.0.0: `05-gioi-thieu.png` shows "Phiên bản 1.0.0" and the old "Không lưu lịch sử tra cứu" copy, while slide 02 still says "Hiển thị đầy đủ". Store assets should match the submitted 1.0.2 build and the corrected retention wording.

## Acceptance criteria

- [x] **AC-1 —** Store screenshots are regenerated with `PORT=<free-port> node scripts/capture-screenshots.mjs` so `05-gioi-thieu.png` shows "Phiên bản 1.0.2" and the corrected Info copy, slide 02 says "Hiển thị rõ" and slide 05 says "Lưu kết quả gần nhất 7 ngày", while all five screens remain accurate; feature graphic is refreshed too.
- [x] **AC-2 —** Screenshots keep Play requirements (portrait 1080×1920, readable text, no stale version strings, old retention wording or debug UI verified by inspection/OCR).
- [x] **AC-3 —** Updated screenshot(s) are uploaded to the Play Console store listing for the 1.0.2 release; no old "Phiên bản 1.0.0" asset remains in `store/screenshots/`.

## Notes

- Files: `store/screenshots/*.png`, `store/feature-graphic.png`, `scripts/capture-screenshots.mjs`; set `PORT` when 8081 is busy (e.g. `PORT=8099 BROWSER=none CI=1 node scripts/capture-screenshots.mjs`).
- Regenerated 2026-12-22 with `BROWSER=none CI=1 PORT=8123 node scripts/capture-screenshots.mjs`: all 5 PNGs are 1080×1920 RGB and feature graphic 1024×500 RGB; visual inspection confirms version 1.0.2, slide 02 "Hiển thị rõ", slide 05 "Lưu kết quả gần nhất 7 ngày" and no old retention wording.
- Play Console verified via browser extension 2026-12-22: default store listing edit page shows 5/8 screenshots, all five dated 22/12/2026 (01-tra-cuu, 02-ket-qua, 03-chi-tiet, 04-muc-phat, 05-gioi-thieu); change is under review.
- TODO-014 manual follow-up still needed: Play Console full description still has the old retention wording and must be replaced from `store/play-listing-vi.md`.
