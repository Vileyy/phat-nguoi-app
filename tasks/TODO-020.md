+++
id = "TODO-020"
title = "Align server lookup timeouts with client and retry once on timeout"
status = "done"
prio = "P7"
bucket = "Correctness"
area = "lookup timeout"
agent = "Vileyy"
commit = "a2d40fd"
created = "2026-12-31"
updated = "2027-01-01"
+++

# TODO-020 · Align server lookup timeouts with client and retry once on timeout

## Context

A tester reported "Không kết nối được nguồn dữ liệu / Máy chủ tra cứu phản hồi quá lâu" for
plate 86BS-434.50 on 31/12/2026. Production was healthy when checked: the API returned 200 in
~2s cold / ~0.1s cached with valid data, and vnetraffic answered in ~0.6s. The message comes
from the client's 20s timeout in `src/services/fine-lookup.ts`, not from bad data.

There is a real budget mismatch: the server route (`src/app/api/lookup+api.ts`) allows 15s for
the nonce page plus 20s for the lookup call, and retries nonce+lookup on 401/403, so a slow
upstream can take 35–70s while the client aborts at 20s. Timeouts are also not retried once
like `network` errors, so a transient slow response shows an error even though the server
later succeeds. This causes false error screens on weak mobile networks or slow upstream.

## Acceptance criteria

- [x] **AC-1 —** The server lookup path has a worst-case budget below the client timeout
      (including the single 401/403 nonce retry) and returns the 502 `upstream_unavailable`
      response before the client aborts; unit tests cover slow, failed and 403-retry paths.
- [x] **AC-2 —** The client retries a timeout once (or stays within one shared timeout budget)
      before showing "Máy chủ tra cứu phản hồi quá lâu"; it still never caches errors and keeps
      the offline/stale fallback, with unit tests for the timeout retry and final timeout error.
- [x] **AC-3 —** No regression in lookup caching, dedupe, stale fallback or result-screen error
      flow; `bun run check`, `bun run test:e2e` and `bunx expo-doctor` pass.

## Notes

- Observed production proof: `GET /api/lookup?plate=86BS43450&type=car` returned 200
  (`not_found`, data as of 2026-12-14).
- Keep auth/nonce retry behavior and the existing Vietnamese error copy; no new dependencies.
- Scope is bounded to timeout budget/retry; do not change the upstream source or UI layout.

## Resolution

- Merged in #35 (`a2d40fd`). `lookup+api.ts` uses one 15s deadline shared by the nonce fetch,
  lookup and 401/403 retry, returning 502 before the app's 20s timeout; `fine-lookup.ts`
  retries a timeout once like a transient network error.
- Verified with `bun run check` (87 unit tests), `bun run test:e2e` (49 passed),
  `bunx expo-doctor` (20/20), `bun audit --audit-level=high` clean, and main CI green.
