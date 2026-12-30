# Play release checklist — Phạt Nguội 24/7 1.0.11

Manual checks to complete in Play Console, EAS and on an Android 15/16 device before
publishing the 1.0.11 update. Items that need Console, EAS build or a real device stay
unchecked until verified there.

## Play Console declarations

- [ ] **Ads:** No — the app has no ads or ad SDKs.
- [ ] **App access:** all functionality is accessible without login or special access.
- [ ] **Content rating:** questionnaire submitted for the 1.0.11 listing.
- [ ] **Target audience:** excludes children (app is for adult vehicle owners).
- [ ] **Government app:** No — independent app, not affiliated with CSGT or the Ministry of
      Public Security; disclaimers and official portal links are present in app and listing.
- [x] **Data safety:** answers from `store/play-data-safety.md` submitted and approved by Google
      on 2026-12-21 (licence plate + vehicle type: `Personal info → Other info`, collected and
      shared, App functionality, encrypted in transit, not used for ads/tracking); wording
      re-checked against 1.0.11 code on 2026-12-30.
- [x] **Privacy policy URL:** `https://phatnguoi247.expo.app/privacy` returns HTTP 200 and shows
      developer "Viley", contact `doanquochieu2104@gmail.com`, updated date 20/12/2026 and the
      "Tóm tắt nhanh" summary (checked 2026-12-30; unchanged in 1.0.11).
- [ ] **Store listing:** screenshots match 1.0.11 (see `store/play-listing-vi.md`).

## Release build (EAS production)

- [ ] `eas.json` production uses `autoIncrement: true` with remote app version source; the local
      EAS production build produced an AAB with `versionName 1.0.11` and `versionCode 17`
      (previous 1.0.10 versionCode 16; EAS remote incremented 16 → 17). Play Console upload and
      confirmation pending.
- [x] AAB manifest shows `targetSdkVersion 36`, `minSdkVersion 24`, `allowBackup=false` and no
      `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` or `SYSTEM_ALERT_WINDOW` (verified with
      bundletool on the 1.0.11 release AAB, versionCode 17).
- [x] Native libraries are 16 KB page-size aligned (verified on the 1.0.11 release AAB,
      versionCode 17: all 24 `arm64-v8a` and 24 `x86_64` `.so` files have ELF `PT_LOAD`
      `p_align=0x4000`; `zipalign -c -P 16 4` passes on the universal APK built from the AAB;
      32-bit ABIs stay 4 KB and are not subject to the 16 KB requirement).
- [ ] Play pre-launch report has no manifest or page-size warnings.
- [ ] `bun run check`, `bun run test:e2e`, `bunx expo-doctor` (20/20), `bun audit --audit-level=high`
      pass on the release commit. Local status on 2026-12-30: `bun run check` passes (65 unit
      tests), `bun run test:e2e` passes (48 tests); `bunx expo-doctor` passes 20/20 after TODO-016
      upgraded the SDK 58 patches (`expo ~58.1.5`, `expo-linking ~58.0.18`, `expo-router ~58.1.2`,
      `expo-splash-screen ~58.0.16`); `bun audit --audit-level=high` is clean after TODO-017
      updated `node-forge` 1.4.4 → 1.6.0 via Expo's `^1.4.0` range (no override; tooling-only
      dependency, absent from web and Android exports).

## Device smoke test (Android 15/16)

Not run yet — device was in use for another app during this check.

- [ ] Lookup by plate for car, motorbike and electric motorbike works.
- [ ] Offline saved lookup (last result, 7 days) still appears with its stale note.
- [ ] Official CSGT link, hotline call, source link and `/privacy` page open correctly.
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
- Release AAB `android/app/build/outputs/bundle/release/app-release.aab` (built locally on
  2026-12-30 from `feature/release-1.0.11` at `639382a`): `versionName=1.0.11`,
  `versionCode=17`, `compileSdkVersion=37`, `targetSdkVersion=36`, `minSdkVersion=24`,
  `allowBackup=false`; permissions are only `INTERNET`, `VIBRATE` and
  `com.phatnguoi247.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`; signer SHA-256 unchanged
  from previous builds (`2D:D3:E0:...:91:51`); 24 `arm64-v8a` and 24 `x86_64` `.so` files
  have ELF `PT_LOAD` `p_align=0x4000`; `zipalign -c -P 16 4` passes on the universal APK
  built from the AAB; SHA-256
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
- EAS remote Android versionCode is 17 (1.0.11; incremented 16 → 17 by the local production
  build); local builds: 1.0.2/8, 1.0.3/9, 1.0.4/10, 1.0.5/11, 1.0.6/12, 1.0.7/13, 1.0.8/14,
  1.0.9/15, 1.0.10/16 and 1.0.11/17.
- `bun run check` passes (65 unit tests), `bun run test:e2e` passes (48 tests, run 2026-12-30),
  `bunx expo-doctor` passes 20/20 and `bun audit --audit-level=high` is clean (run 2026-12-30).
- Live privacy policy URL returns HTTP 200 and contains developer Viley, contact email, updated
  date 20/12/2026 and the "Tóm tắt nhanh" summary (checked 2026-12-30; unchanged in 1.0.11).
- Play Console checked via user screenshot 2026-12-30: Alpha track shows release 16 (1.0.10);
  1.0.11/versionCode 17 is ready to upload.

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
