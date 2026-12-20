+++
id = "TODO-004"
title = "Block unused Android storage permissions"
status = "wip"
prio = "P8"
bucket = "Hardening"
area = "android"
agent = "Vileyy"
commit = "WIP"
created = "2026-12-20"
updated = "2026-12-20"
+++

# TODO-004 · Block unused Android storage permissions

## Context

`bunx expo config --type introspect` shows the merged manifest inheriting `READ_EXTERNAL_STORAGE` and `WRITE_EXTERNAL_STORAGE` (`maxSdkVersion=32`) from `expo-file-system`, although the app never reads or writes external storage. `SYSTEM_ALERT_WINDOW` appears from React Native's debug manifest and must stay out of the release AAB. Removing unused permissions keeps least privilege and avoids Play permission review questions.

## Acceptance criteria

- [ ] **AC-1 —** `app.json` adds `android.blockedPermissions` for `android.permission.READ_EXTERNAL_STORAGE` and `android.permission.WRITE_EXTERNAL_STORAGE`.
- [ ] **AC-2 —** `bunx expo config --type introspect` no longer lists either storage permission.
- [ ] **AC-3 —** The release AAB manifest is inspected with bundletool (or Play pre-launch report) and contains only expected permissions; `SYSTEM_ALERT_WINDOW` is absent from the release manifest and the result is documented.
- [ ] **AC-4 —** `bun run check` and `bunx expo-doctor` pass.

## Notes

- Files: `app.json`; verify with `bundletool dump xmltree --file AndroidManifest.xml`.
