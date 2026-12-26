+++
id = "TODO-006"
title = "Verify remaining Play Console declarations and release build"
status = "done"
prio = "P8"
bucket = "Docs"
area = "release"
agent = "Vileyy"
commit = "790099519082e4a9ae30840da14d03fedf99a991"
created = "2026-12-20"
updated = "2026-12-26"
+++

# TODO-006 · Verify remaining Play Console declarations and release build

## Context

Before submitting the 1.0.2 update, the remaining Play Console declarations and release build requirements need verification: Ads = No, App access = fully accessible without login, content rating, target audience (not children), independent app (not government). The build must also show an incremented versionCode (EAS `production` uses `autoIncrement` with remote app source), targetSdkVersion 36 (Play deadline for updates since 31 Aug 2026), 16 KB page-size native libraries, and correct edge-to-edge behavior on Android 15/16.

## Acceptance criteria

- [x] **AC-1 —** Play Console declarations are verified/correct: Ads = No, App access = all features usable without login or special access, content rating completed, target audience excludes children, government app = No (independent app).
- [x] **AC-2 —** The EAS `production` build produces an AAB with versionName `1.0.2` and a versionCode higher than the currently published build, confirmed in Play Console.
- [x] **AC-3 —** AAB inspection confirms targetSdkVersion 36 (minSdk 24), native libraries are 16 KB page aligned, and Play pre-launch/review reports no manifest or page-size warnings.
- [x] **AC-4 —** Release smoke test on Android 15/16: lookup, offline saved copy, external links/privacy page work; no layout overlap under edge-to-edge and no crash.

## Notes

- Target API policy: https://support.google.com/googleplay/android-developer/answer/11926878
- Related tasks: TODO-001 (Data safety), TODO-002 (privacy policy), TODO-004 (manifest permissions).
- Local evidence 2026-12-22 in `store/play-release-checklist.md`: release AAB is `versionName 1.0.2`, `versionCode 8` (EAS remote versionCode 8; previous production build 1.0.1 versionCode 5); targetSdk 36 / minSdk 24; all 24 arm64-v8a and 24 x86_64 native libs are 16 KB aligned and `zipalign -c -P 16 4` passes.
- Released 2026-12-25 on the Play Console Alpha track as `12 (1.0.6)` (user screenshot, 2026-12-26), superseding the 1.0.2 targets above; declarations processed with App content "Cần chú ý" empty (checked 2026-12-22). Play Console still shows the next-release warning about deprecated edge-to-edge APIs (non-blocking for 1.0.6).
- `bun audit --audit-level=high` has 1 high advisory (`plist` via Expo tooling) outside this task's scope.
