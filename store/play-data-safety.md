# Play Data safety — Phạt Nguội 24/7 (1.0.14)

Answers prepared for the Google Play Console **Data safety** form. Submit them for version
1.0.14, then keep this file in sync with `src/app/privacy.tsx` and the lookup flow on every
release.

## What the app actually does

- The user types a licence plate and selects a vehicle type (car, motorbike or electric
  motorbike) in the app.
- The app sends `plate` and `type` over HTTPS to `src/app/api/lookup+api.ts` (same origin on
  web, `https://phatnguoi247.expo.app` on Android).
- The server sends the plate and vehicle type to `vnetraffic.org` to retrieve public CSGT
  violation announcements and keeps the result in memory for 10 minutes, with a 24-hour stale copy.
- The last lookup result is saved locally on the device (AsyncStorage) for 7 days for offline
  viewing.
- Regulation reminders are scheduled locally on the device (expo-notifications); no push token
  or reminder data is sent to a server, and no reminder data is collected or shared.
- There are no accounts, no ads, no analytics, no crash-reporting SDKs, no location/contacts/
  files/camera access and no device identifiers collected by the app.

## Play Console answers

| Form section                                                        | Answer                                                                                                                    |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Does your app collect or share any of the required user data types? | **Yes**                                                                                                                   |
| Data type                                                           | **Personal info → Other info** (licence plate and vehicle type)                                                           |
| Collected                                                           | **Yes**                                                                                                                   |
| Shared                                                              | **Yes** — licence plate and vehicle type are forwarded to `vnetraffic.org` to perform the lookup                          |
| Processed ephemerally                                               | **No** — last result is cached locally for 7 days; server cache up to 24 hours                                            |
| Required or optional                                                | **Required** for the lookup feature (users can choose not to look up)                                                     |
| Purposes                                                            | **App functionality** only                                                                                                |
| Advertising or marketing                                            | **No**                                                                                                                    |
| Analytics                                                           | **No**                                                                                                                    |
| Personalisation                                                     | **No**                                                                                                                    |
| Encrypted in transit                                                | **Yes** (HTTPS)                                                                                                           |
| Users can request deletion                                          | **Yes** — clear app data in Android settings, or email `doanquochieu2104@gmail.com`; server cache expires within 24 hours |
| Account creation                                                    | **No** — no accounts or sign-in                                                                                           |

Declared data types are exhaustive: **only `Personal info → Other info`**. Do **not** declare
location, contacts, email, names, phone numbers, photos/videos, files, financial info, health,
messages, app activity, web browsing, app performance or device/other IDs — the app does not
collect them.

## Cross-check against the privacy policy

`src/app/privacy.tsx` must stay consistent with the answers above:

- Section 2: only the entered plate and vehicle type are processed to send the lookup request;
  no account, name, phone, email, location, contacts, photos or device identifiers.
- Section 4: the server sends the plate and vehicle type to `vnetraffic.org`; Expo may keep short technical logs.
- Section 5: server memory cache 10 minutes, backup up to 24 hours; on-device saved lookup 7
  days and removed when app data is cleared.
- Section 3 and 7: no advertising/tracking use, no selling/sharing for marketing; deletion via
  Android app-data settings or contact email.
- Quick summary card: only the entered plate and vehicle type are processed; no ads, tracking or
  selling; server keeps results 10 minutes, backup up to 24 hours; phone keeps the last result up
  to 7 days.

Checked against the 1.0.14 code on 2027-01-01: server cache 10 minutes and stale copy 24 hours
(`src/app/api/lookup+api.ts`), local last lookup 7 days (`src/services/lookup-storage.ts`),
local-only regulation reminders (`src/services/regulation-notifications.ts`), and the release
manifest has no analytics/ad SDK permissions or extra data collection. The timeout/retry fix
changes request timing only, not the data collected or shared.

## Before submitting

1. Submit the Data safety answers in Play Console for the 1.0.14 release.
2. Confirm the answers still match the code: `src/app/api/lookup+api.ts`,
   `src/services/lookup-storage.ts` and `src/app/privacy.tsx`.
3. Re-check after any change to the API route, local storage or privacy policy.
