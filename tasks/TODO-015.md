+++
id = "TODO-015"
title = "Refresh Play Store screenshots for 1.0.10"
status = "obsolete"
prio = "P7"
bucket = "Docs"
area = "store listing"
agent = ""
commit = ""
created = "2026-12-30"
updated = "2026-12-30"
+++

# TODO-015 · Refresh Play Store screenshots for 1.0.10

## Context

`store/screenshots/*.png` were captured on 2026-12-22, before the UI changes in 1.0.5–1.0.10
(fines readability, violation cards/status text, explicit hotline call button, privacy quick
summary, compact Info copy, detail error recovery, responsive layout). The Play checklist item
"Store listing: screenshots match 1.0.10" is still unchecked in `store/play-release-checklist.md`.

## Acceptance criteria

- [ ] **AC-1 —** Regenerate all five screenshots in `store/screenshots/` from the current code
      using `scripts/capture-screenshots.mjs` (fake plate fixture only, no real data) at Play's
      required size/aspect.
- [ ] **AC-2 —** Each screenshot matches the 1.0.10 UI (fines readability, result cards/status
      text, detail hotline + error actions, Info/Privacy copy) and contains no outdated claim.
- [ ] **AC-3 —** Update `store/play-release-checklist.md` (tick the screenshots item with date)
      and sync `store/play-listing-vi.md` if any screenshot copy changed; `bun run check` passes.
- [ ] **AC-4 —** Note the manual Play Console upload step for the user in the task/report.

## Notes

- Files: `scripts/capture-screenshots.mjs`, `store/screenshots/`, `store/play-listing-vi.md`,
  `store/play-release-checklist.md`.
- The capture script starts Expo web itself; run with `CI=1`.
