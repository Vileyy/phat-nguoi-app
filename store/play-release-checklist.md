# Play release checklist — Phạt Nguội 24/7 1.0.5

Manual checks to complete in Play Console, EAS and on an Android 15/16 device before
publishing the 1.0.5 update. Items that need Console, EAS build or a real device stay
unchecked until verified there.

## Play Console declarations

- [ ] **Ads:** No — the app has no ads or ad SDKs.
- [ ] **App access:** all functionality is accessible without login or special access.
- [ ] **Content rating:** questionnaire submitted for the 1.0.5 listing.
- [ ] **Target audience:** excludes children (app is for adult vehicle owners).
- [ ] **Government app:** No — independent app, not affiliated with CSGT or the Ministry of
      Public Security; disclaimers and official portal links are present in app and listing.
- [x] **Data safety:** answers from `store/play-data-safety.md` submitted and approved by Google
      on 2026-12-21 (licence plate + vehicle type: `Personal info → Other info`, collected and
      shared, App functionality, encrypted in transit, not used for ads/tracking).
- [x] **Privacy policy URL:** `https://phatnguoi247.expo.app/privacy` returns HTTP 200 and shows
      developer "Viley", contact `doanquochieu2104@gmail.com` and updated date 20/12/2026
      (checked 2026-12-22).
- [ ] **Store listing:** screenshots match 1.0.5 (see `store/play-listing-vi.md`).

## Release build (EAS production)

- [ ] `eas.json` production uses `autoIncrement: true` with remote app version source; EAS
      build produces an AAB with `versionName 1.0.5` and `versionCode` greater than the last
      uploaded version in Play Console. Previous local AAB is 1.0.4 versionCode 10 and EAS
      remote versionCode is 10; the 1.0.5 AAB and Play Console confirmation are pending.
- [x] AAB manifest shows `targetSdkVersion 36`, `minSdkVersion 24`, `allowBackup=false` and no
      `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` or `SYSTEM_ALERT_WINDOW` (verified with
      bundletool on the 1.0.4 release AAB, versionCode 10).
- [x] Native libraries are 16 KB page-size aligned (verified: all 24 `arm64-v8a` and 24
      `x86_64` `.so` files have ELF `PT_LOAD` `p_align=0x4000`; `zipalign -c -P 16 4` passes on
      the universal APK built from the AAB; 32-bit ABIs stay 4 KB and are not subject to the
      16 KB requirement).
- [ ] Play pre-launch report has no manifest or page-size warnings.
- [ ] `bun run check`, `bun run test:e2e`, `bunx expo-doctor` (20/20), `bun audit --audit-level=high`
      pass on the release commit. Local status: check and expo-doctor pass; local e2e could not
      start because port 8081 was in use (CI runs e2e); `bun audit --audit-level=high` reports
      1 high (`plist` via Expo tooling) and 4 moderate advisories, not introduced by these
      tasks.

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
  `feature/release-1.0.4` at `718da62`): `versionName=1.0.4`, `versionCode=10`,
  `targetSdkVersion=36`, `minSdkVersion=24`, `allowBackup=false`; permissions are only
  `INTERNET`, `VIBRATE` and `com.phatnguoi247.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`;
  signer SHA-256 unchanged from previous builds (`2D:D3:E0:...:91:51`); `PAGE_ALIGNMENT_16K`
  verified with `zipalign -c -P 16 4` on the universal APK built from the AAB.
- EAS remote Android versionCode is 10; the last recorded production build in
  `eas build:list` is 1.0.1 versionCode 5 (local builds 1.0.2/8, 1.0.3/9 and 1.0.4/10).
- `bun run check` passes (63 unit tests) and `bunx expo-doctor` is 20/20; local
  `bun run test:e2e` could not start because port 8081 was already in use (CI covers e2e).
- Live privacy policy URL returns HTTP 200 and contains developer Viley, contact email and
  updated date 20/12/2026.
- `bun audit --audit-level=high` currently fails: `plist` high advisory via
  `expo > @expo/config > ... > xcode > simple-plist > plist` (plus 4 moderate advisories).
- Play Console checked via browser extension 2026-12-22: App content "Cần chú ý" is empty and all
  11 declarations are processed (Data safety last updated 21/12/2026); Policy status says no
  issues found; Closed testing Alpha track has release 8 (1.0.2); 12 testers opted in
  continuously for 3 days (14 needed); Pre-launch report has not been generated yet.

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
