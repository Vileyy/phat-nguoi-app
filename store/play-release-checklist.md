# Play release checklist — Phạt Nguội 24/7 1.0.14

Manual checks to complete in Play Console, EAS and on an Android 15/16 device before
publishing the 1.0.14 public release. Items that need Console, EAS build or a real device stay
unchecked until verified there.

## Play Console declarations

- [ ] **Ads:** No — the app has no ads or ad SDKs.
- [ ] **App access:** all functionality is accessible without login or special access.
- [ ] **Content rating:** questionnaire submitted for the 1.0.14 listing.
- [ ] **Target audience:** excludes children (app is for adult vehicle owners).
- [ ] **Government app:** No — independent app, not affiliated with CSGT or the Ministry of
      Public Security; disclaimers and official portal links are present in app and listing.
- [x] **Data safety:** answers from `store/play-data-safety.md` submitted and approved by Google
      on 2026-12-21 (licence plate + vehicle type: `Personal info → Other info`, collected and
      shared, App functionality, encrypted in transit, not used for ads/tracking); wording
      re-checked against 1.0.14 code on 2027-01-01 (local reminders and the timeout/retry fix add
      no data collection).
- [x] **Privacy policy URL:** `https://phatnguoi247.expo.app/privacy` returns HTTP 200 and shows
      developer "Viley", contact `doanquochieu2104@gmail.com`, updated date 20/12/2026 and the
      "Tóm tắt nhanh" summary (checked 2026-12-30; unchanged in 1.0.14).
- [ ] **Store listing:** screenshots match 1.0.14 (see `store/play-listing-vi.md`).

## Release build (EAS production)

- [x] `eas.json` production uses `autoIncrement: true` with remote app version source; the local
      EAS production build produced an AAB with `versionName 1.0.14` and `versionCode 21`
      (EAS remote incremented 20 → 21 while building the release tree with the saved-lookup
      stale-reason fix and the TODO-020 timeout/retry fix; the earlier 1.0.14/versionCode 20
      build from 2027-01-01 was not uploaded). Uploaded to Play Console public release and sent
      for Google review on 2027-01-02; approval pending.
- [x] AAB manifest shows `compileSdkVersion 37`, `targetSdkVersion 36`, `minSdkVersion 24`,
      `allowBackup=false`; no `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`,
      `SYSTEM_ALERT_WINDOW`, `USE_EXACT_ALARM` or `SCHEDULE_EXACT_ALARM`; includes
      `POST_NOTIFICATIONS` and `RECEIVE_BOOT_COMPLETED` from `expo-notifications`, plus its
      normal dependency permissions (`ACCESS_NETWORK_STATE`, `WAKE_LOCK`, `READ_APP_BADGE`,
      launcher badge permissions, `c2dm RECEIVE`, install-referrer bind) (verified with
      bundletool on the 1.0.14 release AAB, versionCode 21).
- [x] Native libraries are 16 KB page-size aligned (verified on the 1.0.14 release AAB,
      versionCode 21: all 25 `arm64-v8a` and 25 `x86_64` `.so` files have ELF `PT_LOAD`
      `p_align=0x4000`; `zipalign -c -P 16 4` passes on the universal APK built from the AAB;
      32-bit ABIs stay 4 KB and are not subject to the 16 KB requirement).
- [ ] Play pre-launch report has no manifest or page-size warnings.
- [x] `bun run check`, `bun run test:e2e`, `bunx expo-doctor` (20/20), `bun audit --audit-level=high`
      pass on the release tree. Local status on 2027-01-02: `bun run check` passes (88 unit
      tests), `bun run test:e2e` passes (50 tests), `bunx expo-doctor` passes 20/20 and
      `bun audit --audit-level=high` is clean.

## Device smoke test (Android 15/16)

Not run yet — device was in use for another app during this check.

- [ ] Lookup by plate for car, motorbike and electric motorbike works.
- [ ] Offline saved lookup (last result, 7 days) still appears with its stale note.
- [ ] Official CSGT link, hotline call, source link and `/privacy` page open correctly.
- [ ] Quy định mới card shows verified updates and opens the official Government source links.
- [ ] No status bar/navigation bar overlap under edge-to-edge and no crash or blank screen.

## Local evidence already checked

- Fines table in `src/data/penalties.ts` verified on 2026-12-30 against the official
  Nghị định 168/2024/NĐ-CP text and Nghị định 238/2026/NĐ-CP (effective 2026-08-15, does not
  change the listed fines); corrected wrong-way fines/points, level-1 alcohol penalties and
  parking entries (TODO-018).
- `app.json`: `android.allowBackup=false` and `blockedPermissions` for
  `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` and `SYSTEM_ALERT_WINDOW`.
- `bunx expo config --type introspect`: `android:allowBackup="false"` and all three blocked
  permissions are marked `tools:node="remove"`.
- Regulation updates in `src/data/regulation-updates.ts` (Nghị định 168/2024/NĐ-CP and
  238/2026/NĐ-CP) are official-source checked; reminders use local-only `expo-notifications`
  with `enableRemoteNotifications: false`, no push token/server and no web scheduling.
- Release AAB `android/app/build/outputs/bundle/release/app-release.aab` (built locally on
  2027-01-02 from commit `409822e` on `feature/release-1.0.14`): `versionName=1.0.14`,
  `versionCode=21`, `compileSdkVersion=37`, `targetSdkVersion=36`, `minSdkVersion=24`,
  `allowBackup=false`; permissions are `INTERNET`, `VIBRATE`, `RECEIVE_BOOT_COMPLETED`,
  `POST_NOTIFICATIONS`, `ACCESS_NETWORK_STATE`, `WAKE_LOCK`,
  `com.phatnguoi247.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`, plus expo-notifications
  transitive normal permissions (`READ_APP_BADGE`, launcher badge permissions, `c2dm RECEIVE`,
  install-referrer bind); signer SHA-256 unchanged from previous builds
  (`2D:D3:E0:...:91:51`); 25 `arm64-v8a` and 25 `x86_64` `.so` files have ELF `PT_LOAD`
  `p_align=0x4000`; `zipalign -c -P 16 4` passes on the universal APK built from the AAB;
  SHA-256 `40e15d722083d4a232bef1c870c7a085e39230c7e1db586f34bc3df61011e0cc`.
  Includes the saved-lookup stale-reason fix (`e5c108b`) and the TODO-020 lookup timeout
  budget/retry fix (merged from `a2d40fd`). Submitted to Play Console public release for review
  on 2027-01-02. Previous 1.0.14/versionCode 20 AAB (2027-01-01, SHA-256
  `c876f4b0f954d5dc1d4562399d4c3127144d4d0b68d7f856bb369e84bd838a59`) was superseded before
  upload because it predated `e5c108b`.
- Previous 1.0.12 release AAB (built locally on 2026-12-31 from `feature/release-1.0.12` at
  `a1e5b83`): `versionName=1.0.12`, `versionCode=18`, `compileSdkVersion=37`,
  `targetSdkVersion=36`, `minSdkVersion=24`, `allowBackup=false`; permissions are `INTERNET`,
  `VIBRATE`, `RECEIVE_BOOT_COMPLETED`, `POST_NOTIFICATIONS`, `ACCESS_NETWORK_STATE`,
  `WAKE_LOCK`, `com.phatnguoi247.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`, plus
  expo-notifications transitive normal permissions (`READ_APP_BADGE`, launcher badge
  permissions, `c2dm RECEIVE`, install-referrer bind); signer SHA-256 unchanged from previous
  builds (`2D:D3:E0:...:91:51`); 25 `arm64-v8a` and 25 `x86_64` `.so` files have ELF `PT_LOAD`
  `p_align=0x4000`; `zipalign -c -P 16 4` passes on the universal APK built from the AAB;
  SHA-256 `8ef751a3bc4834a63b28404f2f30abbb94a4645e0c14740cb782ee02352900f1`.
- Previous 1.0.11 release AAB (built locally on 2026-12-30 from `feature/release-1.0.11` at
  `639382a`): `versionName=1.0.11`, `versionCode=17`, `compileSdkVersion=37`,
  `targetSdkVersion=36`, `minSdkVersion=24`, `allowBackup=false`; permissions are only
  `INTERNET`, `VIBRATE` and `com.phatnguoi247.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`;
  signer SHA-256 unchanged from previous builds (`2D:D3:E0:...:91:51`); 24 `arm64-v8a` and
  24 `x86_64` `.so` files have ELF `PT_LOAD` `p_align=0x4000`; `zipalign -c -P 16 4` passes on
  the universal APK built from the AAB; SHA-256
  `9a62e257492cbd7e498853a1404c097c6b33f5411e33e130ad2041b22a4e6de6`.
- Previous 1.0.10 release AAB (built locally on
  2026-12-29 from `feature/release-1.0.10` at `c8f508b`): `versionName=1.0.10`,
  `versionCode=16`, `compileSdkVersion=37`, `targetSdkVersion=36`, `minSdkVersion=24`,
  `allowBackup=false`; permissions are only `INTERNET`, `VIBRATE` and
  `com.phatnguoi247.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`; signer SHA-256 unchanged
  from previous builds (`2D:D3:E0:...:91:51`); 24 `arm64-v8a` and 24 `x86_64` `.so` files
  have ELF `PT_LOAD` `p_align=0x4000`; `zipalign -c -P 16 4` passes on the universal APK
  built from the AAB; SHA-256
  `29ec9c3269de5283c3254d4a47464ebf6837893c8f3eec243efd0ab2f2a9c645`.
- Previous 1.0.9 release AAB (built locally on 2026-12-28 from the `feature/release-1.0.9` branch
  at `9b91166`): `versionName=1.0.9`, `versionCode=15`, `compileSdkVersion=37`,
  `targetSdkVersion=36`, `minSdkVersion=24`, `allowBackup=false`; permissions are only
  `INTERNET`, `VIBRATE` and `com.phatnguoi247.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`;
  signer SHA-256 unchanged from previous builds (`2D:D3:E0:...:91:51`); 24 `arm64-v8a` and 24
  `x86_64` `.so` files have ELF `PT_LOAD` `p_align=0x4000`; `zipalign -c -P 16 4` passes on the
  universal APK built from the AAB; SHA-256
  `deb6846db88144f21d9de3cd8bb29f0db11c39772f3a4af875c17255f193100d`.
- Previous 1.0.8 release AAB (built locally on 2026-12-27 from the `feature/release-1.0.8`
  working tree bump): `versionName=1.0.8`, `versionCode=14`,
  `compileSdkVersion=37`, `targetSdkVersion=36`, `minSdkVersion=24`, `allowBackup=false`;
  permissions are only `INTERNET`, `VIBRATE` and
  `com.phatnguoi247.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`; signer SHA-256 unchanged
  from previous builds (`2D:D3:E0:...:91:51`); 24 `arm64-v8a` and 24 `x86_64` `.so` files
  have ELF `PT_LOAD` `p_align=0x4000`; `zipalign -c -P 16 4` passes on the universal APK
  built from the AAB; SHA-256
  `1da9e9cd2437913b4abba5f4b89175770ab952f2a932ab9e5494add57871b3b5`.
- Previous 1.0.7 release AAB at `83dea2d`: `versionName=1.0.7`, `versionCode=13`,
  `compileSdkVersion=37`, `targetSdkVersion=36`, `minSdkVersion=24`, `allowBackup=false`;
  signer SHA-256 unchanged (`2D:D3:E0:...:91:51`); SHA-256
  `38b12e0b88213057749b01d8a96ee50929ed4c5dc65b2e84b005d5a8c7d347fb`.
- EAS remote Android versionCode is 21 (1.0.14; remote incremented 20 → 21); local builds:
  1.0.2/8, 1.0.3/9, 1.0.4/10, 1.0.5/11, 1.0.6/12, 1.0.7/13, 1.0.8/14, 1.0.9/15, 1.0.10/16,
  1.0.11/17, 1.0.12/18, 1.0.14/20 and 1.0.14/21.
- `bun run check` passes (88 unit tests), `bun run test:e2e` passes (50 tests),
  `bunx expo-doctor` passes 20/20 and `bun audit --audit-level=high` is clean (run 2027-01-02).
- Live privacy policy URL returns HTTP 200 and contains developer Viley, contact email, updated
  date 20/12/2026 and the "Tóm tắt nhanh" summary (checked 2026-12-30; unchanged in 1.0.14).
- Play Console checked via user screenshots 2027-01-01: closed testing has completed the
  14-day requirement and public release registration is unlocked; Alpha track shows 18
  (1.0.12). Public release 1.0.14/versionCode 21 submitted for review on 2027-01-02 (user
  screenshot: 3 changes sent, quick check running, then Google review); approval pending.

## Commands

```bash
bun run check
bun run test:e2e
bunx expo-doctor
bun audit --audit-level=high
bunx eas-cli build -p android --profile production --local --non-interactive
# Inspect the AAB artifact:
bundletool dump manifest --bundle android/app/build/outputs/bundle/release/app-release.aab
```
