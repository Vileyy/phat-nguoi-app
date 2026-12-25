# Play release checklist — Phạt Nguội 24/7 1.0.6

Manual checks to complete in Play Console, EAS and on an Android 15/16 device before
publishing the 1.0.6 update. Items that need Console, EAS build or a real device stay
unchecked until verified there.

## Play Console declarations

- [ ] **Ads:** No — the app has no ads or ad SDKs.
- [ ] **App access:** all functionality is accessible without login or special access.
- [ ] **Content rating:** questionnaire submitted for the 1.0.6 listing.
- [ ] **Target audience:** excludes children (app is for adult vehicle owners).
- [ ] **Government app:** No — independent app, not affiliated with CSGT or the Ministry of
      Public Security; disclaimers and official portal links are present in app and listing.
- [x] **Data safety:** answers from `store/play-data-safety.md` submitted and approved by Google
      on 2026-12-21 (licence plate + vehicle type: `Personal info → Other info`, collected and
      shared, App functionality, encrypted in transit, not used for ads/tracking).
- [x] **Privacy policy URL:** `https://phatnguoi247.expo.app/privacy` returns HTTP 200 and shows
      developer "Viley", contact `doanquochieu2104@gmail.com` and updated date 20/12/2026
      (checked 2026-12-22).
- [ ] **Store listing:** screenshots match 1.0.6 (see `store/play-listing-vi.md`).

## Release build (EAS production)

- [ ] `eas.json` production uses `autoIncrement: true` with remote app version source; the local
      EAS production build produced an AAB with `versionName 1.0.6` and `versionCode 12`
      (previous 1.0.5 versionCode 11; EAS remote incremented 11 → 12). Play Console upload and
      confirmation pending.
- [x] AAB manifest shows `targetSdkVersion 36`, `minSdkVersion 24`, `allowBackup=false` and no
      `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` or `SYSTEM_ALERT_WINDOW` (verified with
      bundletool on the 1.0.6 release AAB, versionCode 12).
- [x] Native libraries are 16 KB page-size aligned (verified on the 1.0.6 release AAB,
      versionCode 12: all 24 `arm64-v8a` and 24 `x86_64` `.so` files have ELF `PT_LOAD`
      `p_align=0x4000`; `zipalign -c -P 16 4` passes on the universal APK built from the AAB;
      32-bit ABIs stay 4 KB and are not subject to the 16 KB requirement).
- [ ] Play pre-launch report has no manifest or page-size warnings.
- [ ] `bun run check`, `bun run test:e2e`, `bunx expo-doctor` (20/20), `bun audit --audit-level=high`
      pass on the release commit. Local status on 2026-12-25: `bun run check` passes (63 unit
      tests), `bun run test:e2e` passes (37 tests), and `bun audit --audit-level=high` is clean;
      `bunx expo-doctor` is 19/20 because upstream expects newer Expo patches (`expo ~58.1.5`,
      `expo-linking ~58.0.18`, `expo-router ~58.1.2`, `expo-splash-screen ~58.0.16`),
      unchanged in this release.

## Device smoke test (Android 15/16)

Not run yet — device was in use for another app during this check.

- [ ] Lookup by plate for car, motorbike and electric motorbike works.
- [ ] Offline saved lookup (last result, 7 days) still appears with its stale note.
- [ ] Official CSGT link, hotline call, source link and `/privacy` page open correctly.
- [ ] No status bar/navigation bar overlap under edge-to-edge and no crash or blank screen.

## Local evidence already checked

- `app.json`: `android.allowBackup=false` and `blockedPermissions` for
  `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` and `SYSTEM_ALERT_WINDOW`.
- `bunx expo config --type introspect`: `android:allowBackup="false"` and all three blocked
  permissions are marked `tools:node="remove"`.
- Release AAB `android/app/build/outputs/bundle/release/app-release.aab` (built from
  `feature/release-1.0.6` at `35c0a44`): `versionName=1.0.6`, `versionCode=12`,
  `compileSdkVersion=37`, `targetSdkVersion=36`, `minSdkVersion=24`, `allowBackup=false`;
  permissions are only `INTERNET`, `VIBRATE` and
  `com.phatnguoi247.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`; signer SHA-256 unchanged
  from previous builds (`2D:D3:E0:...:91:51`); `PAGE_ALIGNMENT_16K` verified with
  `zipalign -c -P 16 4` on the universal APK built from the AAB; SHA-256
  `7691b903f85515015354b4dfb1a2010c0197e9a82696ec15aeeaa592872d0ffe`.
- EAS remote Android versionCode is 12 (1.0.6); local builds: 1.0.2/8, 1.0.3/9, 1.0.4/10,
  1.0.5/11 and 1.0.6/12.
- `bun run check` passes (63 unit tests) and `bun run test:e2e` passes (37 tests, run
  2026-12-25).
- Live privacy policy URL returns HTTP 200 and contains developer Viley, contact email and
  updated date 20/12/2026.
- `bun audit --audit-level=high` is clean on 2026-12-25 (897 packages checked).
- Play Console checked via browser extension 2026-12-22: App content "Cần chú ý" is empty and all
  11 declarations are processed (Data safety last updated 21/12/2026); Policy status says no
  issues found; Closed testing Alpha track had release 8 (1.0.2); 12 testers opted in
  continuously for 3 days (14 needed); Pre-launch report has not been generated yet.
- Play Console Alpha track shows release 11 (1.0.5) as of 2026-12-25 (user screenshot);
  1.0.6/versionCode 12 is ready to upload.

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
