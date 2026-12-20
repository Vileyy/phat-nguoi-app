# Play release checklist — Phạt Nguội 24/7 1.0.1

Manual checks to complete in Play Console, EAS and on an Android 15/16 device before
publishing the 1.0.1 update. Items that need Console, EAS build or a real device stay
unchecked until verified there.

## Play Console declarations

- [ ] **Ads:** No — the app has no ads or ad SDKs.
- [ ] **App access:** all functionality is accessible without login or special access.
- [ ] **Content rating:** questionnaire submitted for the 1.0.1 listing.
- [ ] **Target audience:** excludes children (app is for adult vehicle owners).
- [ ] **Government app:** No — independent app, not affiliated with CSGT or the Ministry of
      Public Security; disclaimers and official portal links are present in app and listing.
- [ ] **Data safety:** answers from `store/play-data-safety.md` submitted (licence plate +
      vehicle type: `Personal info → Other info`, collected and shared, App functionality,
      encrypted in transit, not used for ads/tracking).
- [ ] **Privacy policy URL:** `https://phatnguoi247.expo.app/privacy` loads (HTTP 200) and shows
      developer "Viley", contact `doanquochieu2104@gmail.com` and updated date 20/12/2026.
- [ ] **Store listing:** screenshots match 1.0.1 (see `store/play-listing-vi.md`).

## Release build (EAS production)

- [ ] `eas.json` production uses `autoIncrement: true` with remote app version source; EAS
      build produces an AAB with `versionName 1.0.1` and `versionCode` greater than the last
      uploaded version in Play Console.
- [ ] AAB manifest shows `targetSdkVersion 36`, `minSdkVersion 24`, `allowBackup=false` and no
      `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` or `SYSTEM_ALERT_WINDOW`.
- [ ] Native libraries are 16 KB page-size aligned (verify with bundletool/`zipalign` or the
      Play pre-launch report); no page-size warnings.
- [ ] Play pre-launch report has no manifest or page-size warnings.
- [ ] `bun run check`, `bun run test:e2e`, `bunx expo-doctor` (20/20), `bun audit --audit-level=high`
      pass on the release commit.

## Device smoke test (Android 15/16)

- [ ] Lookup by plate for car, motorbike and electric motorbike works.
- [ ] Offline saved lookup (last result, 7 days) still appears with its stale note.
- [ ] Official CSGT link, hotline call, source link and `/privacy` page open correctly.
- [ ] No status bar/navigation bar overlap under edge-to-edge and no crash or blank screen.

## Local evidence already checked

- `app.json`: `android.allowBackup=false` and `blockedPermissions` for
  `READ_EXTERNAL_STORAGE` / `WRITE_EXTERNAL_STORAGE`.
- `bunx expo config --type introspect` shows `android:allowBackup="false"` and both blocked
  storage permissions marked `tools:node="remove"` (React Native debug manifest still adds
  `SYSTEM_ALERT_WINDOW` only to debug builds).
- `bunx expo-doctor`: 20/20 checks pass.
- `bun run check`, `bun run test:e2e` and `bun audit --audit-level=high` pass.

## Commands

```bash
bun run check
bun run test:e2e
bunx expo-doctor
bun audit --audit-level=high
bunx eas-cli build -p android --profile production
# After download, inspect the AAB:
# bundletool dump xmltree --file AndroidManifest.xml --module base
```
