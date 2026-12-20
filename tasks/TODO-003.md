+++
id = "TODO-003"
title = "Disable Android auto backup for local lookup data"
status = "done"
prio = "P8"
bucket = "Hardening"
area = "android"
agent = "Vileyy"
commit = "a50a984da4ab298688c73058cde519562497d943"
created = "2026-12-20"
updated = "2026-12-20"
+++

# TODO-003 · Disable Android auto backup for local lookup data

## Context

`app.json` does not set `android.allowBackup`, so Expo defaults it to `true`. Android Auto Backup can then upload the app's AsyncStorage key `phatnguoi247:last-lookup` (licence plate plus violation details, saved by `src/services/lookup-storage.ts`) to the user's Google cloud backup. That contradicts privacy policy section 5: "dữ liệu này chỉ nằm trên máy bạn".

## Acceptance criteria

- [x] **AC-1 —** `app.json` sets `android.allowBackup: false`.
- [x] **AC-2 —** Introspected/prebuilt AndroidManifest contains `android:allowBackup="false"`, covered by a small automated check (config test or documented `expo config --type introspect` verification).
- [x] **AC-3 —** Privacy policy retention wording remains accurate (saved lookup stays on device only), with no other behavior change.
- [x] **AC-4 —** `bun run check` and `bunx expo-doctor` pass.

## Notes

- Files: `app.json`, `src/app/privacy.tsx`, tests under `test/` if a config assertion is added.
