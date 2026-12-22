+++
id = "TODO-014"
title = "Align retention and accuracy wording across app and store listing"
status = "done"
prio = "P8"
bucket = "Correctness"
area = "policy copy"
agent = "Vileyy"
commit = "b745fea"
created = "2026-12-22"
updated = "2026-12-22"
+++

# TODO-014 · Align retention and accuracy wording across app and store listing

## Context

The Info footer, Play full description and screenshot 05 say "Không lưu lịch sử tra cứu", but
the app saves the last lookup locally for 7 days and the server caches results for 10 minutes
with a 24-hour stale copy (disclosed in `src/app/privacy.tsx` and `store/play-data-safety.md`).
Screenshot 02 also claims "Hiển thị đầy đủ lỗi vi phạm nguội" although data may lag. Play's
User Data and Deceptive Behavior policies require accurate, consistent disclosures and metadata.

## Acceptance criteria

- [x] **AC-1 —** Replace the "Không lưu lịch sử tra cứu" wording in the Info footer, `store/play-listing-vi.md` and `scripts/capture-screenshots.mjs` slide 05 with accurate text consistent with the privacy policy/Data safety (server caches results temporarily up to 24 hours; device keeps the last result up to 7 days).
- [x] **AC-2 —** Reword the absolute "Hiển thị đầy đủ" claim in screenshot 02; keep the independent-app disclaimer, official CSGT link and reference-data note in the app, listing and screenshots.
- [x] **AC-3 —** Add a regression test that the inaccurate phrases are absent from app/listing/screenshot copy; `bun run check` and `bun run test:e2e` pass.

## Notes

- Files: `src/app/(tabs)/info.tsx`, `store/play-listing-vi.md`, `scripts/capture-screenshots.mjs`, tests.
- Do this before refreshing Play screenshots in TODO-005; redeploy the web build after copy changes so `/privacy` stays in sync with the app.
- Implemented 2026-12-22: Info privacy card + footer now state server keeps results up to 24 hours and the device keeps the latest result up to 7 days; listing mirrors it; screenshot slide 02 says "Hiển thị rõ", slide 05 says "Lưu kết quả gần nhất 7 ngày"; regression tests added in `test/play-data-safety.test.ts`.
- Manual follow-up: paste the updated `store/play-listing-vi.md` full description into Play Console and regenerate screenshots in TODO-005.
