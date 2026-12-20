+++
id = "TODO-003"
title = "Disable Android auto backup for local lookup data"
status = "wip"
prio = "P8"
bucket = "Hardening"
area = "android"
agent = "Vileyy"
commit = "WIP"
created = "2026-12-20"
updated = "2026-12-20"
+++

# TODO-003 · Disable Android auto backup for local lookup data

## Context

`app.json` does not set `android.allowBackup`, so Expo defaults it to `true`. Android Auto Backup can then upload the app's AsyncStorage key `phatnguoi247:last-lookup` (licence plate plus violation details, saved by `src/services/lookup-storage.ts`) to the user's Google cloud backup. That contradicts privacy policy section 5: "dữ liệu này chỉ nằm trên máy bạn".

## Acceptance criteria

- [ ] **AC-1 —** `app.json` sets `android.allowBackup: false`.
- [ ] **AC-2 —** Introspected/prebuilt AndroidManifest contains `android:allowBackup="false"`, covered by a small automated check (config test or documented `expo config --type introspect` verification).
- [ ] **AC-3 —** Privacy policy retention wording remains accurate (saved lookup stays on device only), with no other behavior change.
- [ ] **AC-4 —** `bun run check` and `bunx expo-doctor` pass.

## Notes

- Files: `app.json`, `src/app/privacy.tsx`, tests under `test/` if a config assertion is added.
