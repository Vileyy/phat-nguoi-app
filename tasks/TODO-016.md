+++
id = "TODO-016"
title = "Update Expo SDK 58 patch dependencies so expo-doctor is 20/20"
status = "done"
prio = "P7"
bucket = "Cleanup"
area = "dependencies"
agent = "Vileyy"
commit = "63d7059"
created = "2026-12-30"
updated = "2026-12-30"
+++

# TODO-016 · Update Expo SDK 58 patch dependencies so expo-doctor is 20/20

## Context

`bunx expo-doctor` is 19/20 on 1.0.10: upstream expects newer Expo SDK 58 patches
(`expo ~58.1.5`, `expo-linking ~58.0.18`, `expo-router ~58.1.2`, `expo-splash-screen ~58.0.16`).
AGENTS.md §4 requires `expo-doctor` 20/20 before "done"; the 1.0.10 release shipped without it.

## Acceptance criteria

- [x] **AC-1 —** Use `bunx expo install --check` / `--fix` to bring `expo`, `expo-linking`,
      `expo-router`, `expo-splash-screen` (and any other flagged Expo package) to the expected
      SDK 58 patch versions; `bun.lock` updated; no hand-edited versions.
- [x] **AC-2 —** `bunx expo-doctor` reports 20/20.
- [x] **AC-3 —** `bun run check`, `bun run test:e2e`, and a web export (`bun run deploy:web` dry
      run / `expo export --platform web`) pass after the upgrade; navigation and icons still work.
- [x] **AC-4 —** Update the `expo-doctor` status note in `store/play-release-checklist.md`.

## Notes

- SDK-58 docs: https://docs.expo.dev/versions/v58.0.0/ ; never `bun add` for Expo/RN packages.
- If a patch requires a code migration, keep it minimal and note it in the task.
