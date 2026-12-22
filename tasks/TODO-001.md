+++
id = "TODO-001"
title = "Declare lookup data in Play Data safety"
status = "done"
prio = "P9"
bucket = "Docs"
area = "Play Console"
agent = "Vileyy"
commit = "e8f93db"
created = "2026-12-20"
updated = "2026-12-22"
+++

# TODO-001 · Declare lookup data in Play Data safety

## Context

For the 1.0.2 update, the app sends the user-entered licence plate and vehicle type from the device to `src/app/api/lookup+api.ts`; the server forwards the plate to `vnetraffic.org`, keeps results in memory for 10 minutes with a 24-hour stale copy, and the client saves the last result locally for 7 days. Play Data safety must not declare "No data collected" — that would mismatch the real flow and risk rejection.

## Acceptance criteria

- [x] **AC-1 —** Play Console Data safety declares licence plate and vehicle type as `Personal info → Other info`: collected and shared, used for App functionality, encrypted in transit, not used for advertising or tracking.
- [x] **AC-2 —** The Play declarations match privacy policy sections 2, 4 and 5 (server forwarding to vnetraffic.org, retention, no ad/tracking use).
- [x] **AC-3 —** The submitted answers are recorded in the repo (for example `store/play-data-safety.md`) so the next release can be re-checked against the code.
- [x] **AC-4 —** No data types are declared that the app does not actually handle (no location, contacts, email, files, device IDs or analytics).

## Notes

- Play policy: Data safety section must reflect what the app actually does.
- Check both the Play Console form and the privacy policy wording together.
- Verified 2026-12-22 against 1.0.2 code: `store/play-data-safety.md` matches privacy policy sections 2, 4, 5, cache TTLs (10 min / 24 h server, 7 days local) and the release manifest data permissions.
- Still manual in Play Console: verify the submitted form stays approved after any data-handling change.
- Data safety submitted and approved by Google on 2026-12-21 (confirmed by user).
