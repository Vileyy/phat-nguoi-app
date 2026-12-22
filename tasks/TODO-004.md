+++
id = "TODO-004"
title = "Block unused Android storage permissions"
status = "done"
prio = "P8"
bucket = "Hardening"
area = "android"
agent = "Vileyy"
commit = "2c73f4a"
created = "2026-12-20"
updated = "2026-12-22"
+++

# TODO-004 · Block unused Android storage permissions

## Context

`bunx expo config --type introspect` shows the merged manifest inheriting `READ_EXTERNAL_STORAGE` and `WRITE_EXTERNAL_STORAGE` (`maxSdkVersion=32`) from `expo-file-system`, although the app never reads or writes external storage. `SYSTEM_ALERT_WINDOW` appears from React Native's debug manifest and must stay out of the release AAB. Removing unused permissions keeps least privilege and avoids Play permission review questions.

## Acceptance criteria

- [x] **AC-1 —** `app.json` adds `android.blockedPermissions` for `android.permission.READ_EXTERNAL_STORAGE` and `android.permission.WRITE_EXTERNAL_STORAGE`.
- [x] **AC-2 —** `bunx expo config --type introspect` no longer lists either storage permission.
- [x] **AC-3 —** The release AAB manifest is inspected with bundletool (or Play pre-launch report) and contains only expected permissions; `SYSTEM_ALERT_WINDOW` is absent from the release manifest and the result is documented.
- [x] **AC-4 —** `bun run check` and `bunx expo-doctor` pass.

## Notes

- Files: `app.json`; verify with `bundletool dump xmltree --file AndroidManifest.xml`.
- Verified 2026-12-22 on the 1.0.2 release AAB (`versionCode 8`): only `INTERNET`, `VIBRATE` and the app's dynamic receiver permission; no `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` or `SYSTEM_ALERT_WINDOW`; `allowBackup=false`. Documented in `store/play-release-checklist.md`.
- `expo config --type introspect` keeps the three entries marked `tools:node="remove"`; `bun run check` and `bunx expo-doctor` (20/20) pass.
