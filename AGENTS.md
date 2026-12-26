# Phạt Nguội 24/7 — AGENTS.md

Operational source of truth for humans and agents working on this repo. Read this file before
changing anything; when it disagrees with the README, this file wins.

## 1. What this is

Expo (React Native + web) app that looks up traffic fines by licence plate for cars, motorbikes and
electric motorbikes in Vietnam.

**Primary audience: older Vietnamese users (50+).** Every design and copy decision is judged by
"can my grandmother use this on her phone, in the sun, without glasses?".

Ship-ready: 6 screens, real data through a server route, web deploy on Expo Hosting, Android/iOS
build configs. No login, no payments, no personal data collection.

## 2. Stack (what actually runs)

| Layer   | Tech                                                                      |
| ------- | ------------------------------------------------------------------------- |
| App     | Expo SDK **58**, Expo Router, React 19.3, RN 0.88                         |
| Web     | `expo export --platform web`, `web.output: "server"` (API route needs it) |
| API     | `src/app/api/lookup+api.ts` → aggregates CSGT announcements (vnetraffic)  |
| Tooling | bun (`bun.lock`) — never npm/yarn/pnpm                                    |
| Tests   | Jest + ts-jest (unit, `test/`), Playwright (e2e, `e2e/`)                  |
| Deploy  | Expo Hosting `https://phatnguoi247.expo.app`, EAS for native builds       |

## 3. Repo tree

```
src/
  app/
    _layout.tsx            # Stack: (tabs) → result → detail
    (tabs)/_layout.tsx     # Tabs navigator, custom BottomNav tab bar
    (tabs)/index.tsx       # Tra cứu (home)
    (tabs)/fines.tsx       # Bảng mức phạt
    (tabs)/info.tsx        # Giới thiệu / nguồn dữ liệu
    result.tsx             # Kết quả tra cứu
    detail.tsx             # Chi tiết một vi phạm
    privacy.tsx            # Chính sách quyền riêng tư (public tại /privacy)
    api/lookup+api.ts      # Server route: cache 10 phút, stale 24 giờ, nonce refresh
  components/              # Screen shell, BottomNav, TopBar, ViolationCard, AppIcon, AppCrash
  constants/               # Palette, Spacing, vehicles
  data/penalties.ts        # Bảng mức phạt tham khảo (Nghị định 168/2024)
  lib/                     # plate formatting, apiBaseUrl, datetime, query param helper
  services/fine-lookup.ts  # Client fetch + in-memory cache 2 phút + bản lưu offline
  services/lookup-storage.ts # AsyncStorage: kết quả tra cứu gần nhất (7 ngày)
  types/traffic.ts
test/                      # Unit tests, mirrors src/
e2e/                       # Playwright: flows + UX gate for elderly users
tasks/                     # Roadmap task files TODO-NNN.md (source of truth) + README
TODO.md                    # Generated roadmap dashboard (never hand-edit)
.opencode/                 # Slash commands + skills: create-task, claim-task
scripts/                   # Icons, screenshots, roadmap tooling (roadmap.mjs + test)
```

## 4. Commands (run before saying "done")

```bash
bun run check          # lint + typecheck + format:check + unit + roadmap checks (the gate)
bun run test           # Jest unit tests
bun run test:e2e       # Playwright (starts expo web on :8081 by itself, use CI=1)
bun run lint           # eslint (warnings are failures in review)
bun run typecheck      # tsc --noEmit
bun run format         # prettier --write .
bunx expo-doctor       # dependency/config health — must be 20/20
bun run todo list      # open roadmap tasks, highest priority first
bun run test:roadmap   # roadmap tooling tests (also part of bun run check)
bun run todo check     # roadmap fresh and valid (also part of bun run check)
```

`bun run check && bun run test:e2e && bunx expo-doctor` is the definition of done.

## 5. Non-negotiable UX rules (older users)

These are enforced by `e2e/ux.spec.ts`; a change that breaks it is not shippable.

1. **Text size.** Body ≥ 16 px, secondary ≥ 14 px, absolute floor 13 px (only version/caption text).
   Never 10–12 px. Plate input ≥ 18 px.
2. **Tap targets.** Every button/tab/link/input ≥ 44×44 px (prefer 48). Never rely on `hitSlop`
   alone; the visible box must be big enough. Keep ≥ 8 px between neighbouring targets.
3. **Contrast.** Text ≥ 4.5:1. On the blue gradient, small text goes inside a dark scrim chip
   (`rgba(4,24,64,0.32)`), never thin white on the bright end of the gradient.
4. **Copy.** Plain Vietnamese, full sentences, no abbreviations or English. Errors say what to do:
   "Không kết nối được máy chủ tra cứu. Vui lòng kiểm tra mạng và thử lại." Buttons name the action
   ("Tra cứu ngay", "Thử lại"), not "OK"/"Submit".
5. **One primary action per screen.** Secondary actions are visibly quieter.
6. **No hidden affordances.** No swipe-only, long-press-only, hover-only, or auto-dismissing
   messages. Every gesture also has a visible button. Bottom-nav labels always visible (never
   icon-only).
7. **Labels above inputs**, not placeholder-only. `autoCapitalize`, no punctuation required for a
   plate (`29a-123.45` and `29A12345` both work).
8. **State is never lost.** Switching tabs keeps the typed plate; a lookup survives opening a
   detail. No empty flash: server and client must render the same first frame (see §12).
9. **Motion.** One animation layer, ≤ 300 ms, easing `out(cubic)`. Never stack a navigator
   animation plus an inner screen animation. Motion must not be required to understand the screen.
10. **Money and plates are formatted** (`18.000.000 đ`, `29A-123.45`), never raw numbers.
11. **Legal honesty.** Data is a reference: every result screen keeps the "chỉ mang tính tham khảo"
    note and the official CSGT link. Home, fine table and privacy page also link to the official
    government source (`.gov.vn`). Never invent fines or penalty amounts.

Visual identity: deep blue gradient (`Palette`), white cards, 20–28 px radii. Reuse
`Palette`/`Spacing` — no hard-coded hex values in screens.

## 6. Code rules

1. **Tests are mandatory.** Logic in `src/lib`, `src/services`, `src/data`, `src/app/api` needs a
   unit test that fails before the change. User-visible flow changes need an e2e test. No test = not
   finished.
2. **Lint, types, format clean — including warnings.** `bun run check` must pass. Never disable a
   rule inline to get green; fix the code (one narrow `eslint-disable-next-line` with a reason is
   acceptable for vendor quirks).
3. **TypeScript strict, no `any`.** Use `unknown` + narrowing at boundaries. Validate URL params
   (`?type=`) before use — an unknown vehicle type must fall back to `car`, never spin forever.
4. **Small and obvious.** Reuse helpers, delete dead code/props, one job per function. If a diff
   grows without user-visible benefit, shrink it.
5. **Comments say why, in one line**, not what the next line does. Vietnamese or English, never
   narrate the code.
6. **Routes stay thin**: screens render, `services/` talks to the network, `lib/` holds pure
   functions. Server-only code lives in `src/app/api/**`.
7. **No new dependency** without a clear need and `bunx expo install` (never `bun add` for Expo/RN
   packages). Read the SDK-58 docs first: <https://docs.expo.dev/versions/v58.0.0/>.
8. **Caching.** Client cache = 2 minutes (`services/fine-lookup.ts`). Kết quả tra cứu gần nhất
   được lưu 7 ngày trong AsyncStorage (`services/lookup-storage.ts`) và dùng khi mất mạng, kèm
   cờ `stale`. Server cache = 10 minutes, stale fallback = 24 hours. Anything touching them needs a
   unit test.

## 7. Roadmap / TODO workflow (`tasks/`)

Ideas and known work are captured as roadmap files so nothing is forgotten and anyone
(human or agent) can pick up the next open item. Same model as SNAPPIO.

- **Source of truth:** one file per task — `tasks/TODO-NNN.md` (TOML frontmatter between
  `+++` fences + markdown body with `## Context` and `## Acceptance criteria`). See
  `tasks/README.md`.
- **Generated:** `TODO.md` — a dashboard grouped by status. **Never hand-edit it**; run
  `bun run todo render`.
- **Statuses:** `open · wip · done · obsolete`. Priorities `P9` (highest) … `P1`.
  Buckets: Correctness · Hardening · Prevention · Security · Performance · Architecture · Docs · Migration · Cleanup.

```bash
bun run todo new --title "<idea>" --bucket Architecture --prio P5 --area "..."
bun run todo list                 # open items, highest priority first
bun run todo claim TODO-NNN       # status=wip, agent=$AGENT_ID (fallback: git user.name)
bun run todo claim TODO-NNN --steal --reason "..."
bun run todo done TODO-NNN --commit <hash>
bun run todo render               # regenerate TODO.md
bun run todo check                # gate: TODO.md fresh + frontmatter valid
bun run test:roadmap              # roadmap tooling tests (also part of bun run check)
```

### Slash commands (OpenCode)

- **`/create-task <idea>`** — loads `.opencode/skills/create-task/SKILL.md`: capture the
  task (`bun run todo new`), fill `## Context` + `## Acceptance criteria`, format, render
  and check the roadmap, **never commit or push**, then reply with a short Vietnamese
  summary (title + content). Leave files uncommitted for review.
- **`/claim-task TODO-NNN`** — loads `.opencode/skills/claim-task/SKILL.md`:
  1. `bun run todo claim TODO-NNN`, commit the wip claim and **push `main`** immediately so
     other devs/agents see it is claimed by our agent id.
  2. Create `feature/TODO-NNN-<short-slug>` off `origin/main`.
  3. Implement strictly per acceptance criteria; follow §5–§6, reuse helpers/tokens, add
     unit + e2e tests, run `bun run check` (lint, typecheck, format, unit + roadmap tests,
     `todo check`), `bun run test:e2e`, `bunx expo-doctor`, and regression-check related
     flows.
  4. Confirm briefly in Vietnamese what is done + test results/gaps, then push the feature
     branch, wait for CI on the branch (`feature/**` is CI-enabled), fix failures until
     green.
  5. Merge into `main` (PR via `gh` when available, otherwise local `--no-ff` merge), wait
     for `main` CI, delete the feature branch locally + remotely, update local `main`.
  6. Verify every acceptance criterion against the merged code/tests; tick `- [x]` in
     `tasks/TODO-NNN.md` only for ACs fully met (never tick partial/unverified ones; stop
     and report if any AC cannot be met). Then run `bun run todo done TODO-NNN --commit <merge-hash>`,
     commit the done update + ticked ACs and push `main` so others know the task is
     finished. Final concise Vietnamese report.

Rules:

- **Capture immediately** whenever you find a bug, gap or new idea during work: run
  `bun run todo new`, fill `## Context` and `## Acceptance criteria`, and leave
  `status = "open"` — **do not claim** on capture.
- One task per file, `id` always equals the filename; never reuse a number (mark abandoned
  work `obsolete` instead of deleting it).
- Claim before working; `done` only after the change is committed/merged.
- Acceptance criteria are checkboxes (`- [ ] **AC-1 —** ...`). Before marking a task
  `done`, verify each one against code/tests/QA and tick `- [x]` only for fully met items.
- After creating one or more `tasks/TODO-NNN.md` files, summarize what was captured in chat
  (id, title, priority, bucket, gist of acceptance criteria) and stop — leave the roadmap
  files **uncommitted** until the user asks to commit/push or runs `/claim-task`.
- `/claim-task` is the exception to §10.1 (commit finished work on the feature branch,
  merge `main`, update local `main`). Every push follows the repo push workflow:
  `git fetch origin` → `git rebase origin/main` → re-run gates → `git push` (never push a
  branch behind `origin/main`; use `--force-with-lease` only on a rewritten feature branch,
  never on `main`). Resolve a `TODO.md` conflict by taking main's copy and re-running
  `bun run todo render`; use `GIT_EDITOR=true git rebase --continue`.

## 8. Data source — do not guess

`src/app/api/lookup+api.ts`:

- Fetches the vnetraffic page to read a nonce (`NONCE_TTL` 20 min), then POSTs to
  `wp-json/vne/v1/lookup`. Retries once with a fresh nonce on 401/403.
- In-memory cache per `plate:type` (`CACHE_TTL` 10 min, `STALE_TTL` 24 h). Cold call ≈ 1.5–2 s;
  cached ≈ 0.1 s. The deployed serverless instance may have a cold cache.
- Upstream failure + cached copy → 200 with `stale: true`; the app must show
  "Nguồn dữ liệu đang bận, đang hiển thị bản lưu gần nhất."
- Invalid plate → 400 `{ error: 'invalid_plate' }`; upstream down → 502 `upstream_unavailable`.
- `process.env.EXPO_PUBLIC_API_URL` wins; web uses same origin; dev derives the Metro IP from
  `Constants.expoConfig.hostUri`; production falls back to `https://phatnguoi247.expo.app`.

## 9. Tests

- Unit (`test/**/*.test.ts`, Jest, node env): plate formatting/validation, `apiBaseUrl`, the lookup
  cache/dedupe/error mapping, the API route (cache, stale, 403 retry, mapping, 400/502), penalty
  data integrity. Mock `fetch`; never hit the network.
- E2E (`e2e/*.spec.ts`, Playwright, mobile viewport 390×844): home, result, detail, tab navigation,
  caching (no second API call), retry/error, plus `ux.spec.ts` (font/tap-target/overflow gate).
- E2E is hermetic: `mockLookupApi` intercepts `/api/lookup*` with fixtures. No real network.
- Tests must not depend on execution order or wall-clock time.

## 10. Git & commit rules

1. **Never commit when a coding task finishes** unless the user explicitly says "commit" / "push".
   Leave the tree dirty, then report in Vietnamese by file/screen. Exception: `/claim-task` runs
   the roadmap workflow in §7 (claim on `main`, feature branch, CI, merge, mark done, push `main`).
2. Conventional Commits (`commitlint` + husky): `<type>(<scope>): <subject>`, types
   `build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test`, subject ≤ 100 chars, lowercase,
   no trailing period.
3. Pre-commit runs unit tests + `lint-staged` (eslint --fix, prettier, typecheck). Never bypass with
   `--no-verify`; fix the failure.
4. Before push: `git fetch origin` → rebase on `origin/main` (or `master`) → re-run
   `bun run check` and `bun run test:e2e` → push. Use `--force-with-lease` only after a rebase
   rewrote already-pushed commits.
5. Never commit `.env*`, keystores, `dist/`, `node_modules/`.

## 11. Deploy

```bash
bun run deploy:web                                     # expo export web + eas-cli deploy --prod
bunx eas-cli build -p android --profile preview         # APK for testers
bunx eas-cli build -p android --profile production --local --non-interactive  # AAB local like Monevo
```

Play AAB builds must run **locally on the laptop** (`--local` / Gradle, not EAS cloud). Put the
artifact at `android/app/build/outputs/bundle/release/app-release.aab` (same layout as Monevo;
`android/` is gitignored, never leave it at repo root or temp). Then run
`open -R android/app/build/outputs/bundle/release/app-release.aab` so Finder selects the file
for dragging into Play Console closed testing.

API routes ship with the web deploy; there is no separate backend. After deploy, verify
`https://phatnguoi247.expo.app/api/lookup?plate=49A89074&type=car` returns 200 with violations.

Every release build report must paste the full release notes from `store/release-notes-<version>.md`
in a copyable code block so the user can paste it into Play Console's "What's new" without opening
the file.

## 12. Known pitfalls — do not repeat

| Symptom                                           | Cause / fix                                                                                                                                                     |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Hydration failed" on web, screen rebuilt on load | Icons rendered only after fonts load. Use `Ionicon`/`MaterialIcon` from `components/app-icon.tsx`, never import `@expo/vector-icons` directly in a screen.      |
| Blank gradient flash on first web load            | `asyncRoutes` on web delays the first screen; keep `extra.router.asyncRoutes.web = false`.                                                                      |
| Spinner that never stops on `/result`             | Invalid `type` URL param; use `toVehicleType()` fallback.                                                                                                       |
| Content slides twice when opening result/detail   | Navigator animation + `Screen` push animation at the same time. `Screen` only animates on web for push screens.                                                 |
| Detail screen fires a second lookup               | Bypassing `lookupFines` cache. Use `getViolation`/`lookupFines` only.                                                                                           |
| Tabs lose typed plate / Android back exits app    | Using `router.replace` for tabs. Tabs live in `(tabs)`; use `router.navigate`.                                                                                  |
| Second request slower than the first              | Serverless cold cache — expected, not a bug.                                                                                                                    |
| `expo-doctor` red after adding a library          | Run `bunx expo install --check` then `--fix`; never hand-edit versions.                                                                                         |
| e2e can't find `tab-home` twice                   | Hidden screens stay in the DOM; use `visible(page, 'tab-home')` from `e2e/fixtures.ts`.                                                                         |
| `tsc` cannot find `jest`/`describe`               | `tsconfig.json` must keep `"types": ["jest", "node", "react"]`.                                                                                                 |
| Dependency's build step never ran                 | Bun skips dependency lifecycle scripts; add the package to `trustedDependencies` in `package.json` and reinstall.                                               |
| White screen when render throws                   | Keep the `ErrorBoundary` export in `app/_layout.tsx`; it renders `components/app-crash.tsx`.                                                                    |
| Offline never shows the saved copy                | `lookupFines` must go through `loadLastLookup`; never call `requestLookup` directly or the fallback is lost.                                                    |
| Splash trắng + tên app khi mở bằng Expo Go        | Expo Go hiện màn hình chờ riêng, không dùng splash native. Splash thật chỉ thấy trên APK/preview; trong app đã có `components/app-splash.tsx` để giữ nhận diện. |

## 13. Next work (do not skip ahead)

1. Release build verification on a real Android device (TalkBack, font scale 1.3/1.5).
2. Fine table: verify penalty amounts against the current Nghị định before each release.
3. Play Console: privacy policy, Data safety, store assets (see the deployment checklist).
4. Optional: haptics on lookup, skeleton instead of spinner.

<!-- agent-workflow:start -->

**Mandatory:** every agent working in this repo (OpenCode, Claude Code via `CLAUDE.md` →
`@AGENTS.md`, Gemini CLI via `GEMINI.md`, Cursor, Copilot, Windsurf, Cline, Codex, or any
other agent) must read this entire `AGENTS.md` (including this agent-workflow block) before
acting and must follow it. If a rule here conflicts with a habit or another file, this file
wins; if a request would break a rule, stop and tell the user.

### Required skills and tools (mandatory)

Do not start coding before reading this file and loading the relevant skill for the task:

- **All coding tasks:** `ponytail` (lazy senior dev mode — smallest complete change).
- **Self-review before push:** `ponytail-review`; repo audits use `ponytail-audit` / `ponytail-debt`.
- **Planning ambiguous/large changes:** `grill-with-docs` (creates glossary/ADRs) or `grill-me`
  for non-code work; record terms/decisions with `domain-modeling` (`GLOSSARY.md` + `docs/adr/`).
- **Module/interface design, seams, refactors:** `codebase-design`.
- **Any UI/UX work:** `ui-ux-pro-max` first (+ `design-system` / `ui-styling` when relevant).
- **Writing/fixing tests:** `test-driven-development`; debugging failures: `debugging-and-error-recovery`,
  `diagnosing-bugs` for hard bugs/performance regressions; external facts: `research`.
- **Trust boundaries, auth, input, secrets:** `security-and-hardening`.
- **High-stakes or ambiguous decisions:** `doubt-driven-development`.
- **Before push/merge:** `code-review-and-quality` + `code-review` (standards + spec axes),
  `pr` for PR bodies; performance work: `performance-optimization`.
- **Git history/branching:** `git-workflow-and-versioning`; docs/ADRs: `documentation-and-adrs`;
  editing skills/`AGENTS.md`: `writing-for-agents`.
- **Every non-trivial task:** `agentmemory` recall at start, save durable facts at decision/end.

If a required skill or tool is missing, tell the user the exact install command and continue
with the fallback rules written in this file — never silently skip it. This project's
`opencode.json` loads the Ponytail plugin, global skills live in `~/.agents/skills`, and the
agentmemory MCP server is configured globally.

## Automated task workflow

Every roadmap task runs end-to-end through the `/claim-task` skill: claim → feature branch →
implement + tests → gates → self-review → push → PR → CI green → merge to `main` →
verify and tick acceptance criteria → mark `done` → push `main`.

Work started outside `/claim-task` (ad-hoc fix, question, exploration) follows the same code
flow and security rules, but leaves changes **uncommitted** until the user explicitly asks to
commit or push.

### Branch policy

- **Never write code directly on `main`.** Code lands only through a feature branch
  and a merged PR (or local `--no-ff` merge when `gh` is unavailable).
- **The only direct commits allowed on `main`** are roadmap state commits
  (`chore(todo): claim …`, `chore(todo): mark … done`) with no app code.
- Feature branch name: `feature/TODO-NNN-<short-slug>` (lowercase kebab-case, ≤ 5 words),
  created off fresh `origin/main`.
- **Never force-push `main`** and never bypass branch protection
  (no `--admin`, no disabling required checks, no `--no-verify`).
  Use `--force-with-lease` only on your own feature branch after a rebase.
- Never rewrite history of shared branches; never delete or reset unrelated work.
- If the remote rejects a push or protection blocks the merge, **stop and report the exact
  blocker** — never work around it.

### Git push workflow

Before every push: `git fetch origin` → `git rebase origin/main` → re-run the gates →
`git push`. Resolve a `TODO.md` conflict by taking `main`'s copy and re-running
`bun run todo render` (it is generated). Use `GIT_EDITOR=true git rebase --continue` so the
rebase never hangs on an editor.

### PR, CI and merge

1. Push the feature branch and open a PR (`gh pr create --fill`) when `gh` is available.
2. Wait for CI on the branch; if any job fails, fix the root cause on the feature branch,
   re-run gates, push and wait again. Green CI is mandatory.
3. Merge only when CI is green: `gh pr merge --auto --merge --delete-branch` when the repo has
   auto-merge enabled (or wait with `gh pr checks --watch`, then merge). Without `gh`, merge
   locally with `--no-ff` after CI is green.
4. Never merge with failing checks, uncommitted work, or unrelated changes.
5. If CI is unavailable or blocked, stop and report — do not force a merge.

### Stop conditions (ask/report instead of guessing)

- Task is `done`/`obsolete`, or `wip` held by another agent (only `--steal` with explicit user
  confirmation).
- Unrelated uncommitted user work in the tree — never commit, reset, or stash it.
- Acceptance criteria ambiguous or contradicting the code — ask one question before coding.
- Gate/CI failure outside the task's scope, missing permissions, protected branch rejection.
- **High-risk change requires explicit user confirmation before merge**: destructive DB
  migration/backfill, auth/authorization or encryption changes, deploy/infra/CI secrets,
  dependency additions, public API breaking change, anything touching production data.
- Destructive or production-affecting action (deploy, DB migration/reset, deleting data,
  publishing a release) — requires explicit user request.

### Definition of done

A task is done only when all of these are true:

- Every acceptance criterion is implemented and ticked `- [x]` after verification on merged code.
- Tests cover each AC and edge cases; no skipped/focused tests left; changed modules covered.
- All gates pass with zero errors and warnings, plus `bun audit --audit-level=high` clean.
- Self-review done (diff read end to end, no secrets/debug leftovers/unrelated edits).
- PR merged to `main`, CI green on `main`, feature branch deleted.
- Task marked `done` with merge hash, `TODO.md` regenerated, pushed to `main`.
- Docs/store copy/config examples updated; user-facing report sent in Vietnamese.

## Ponytail mode

Coding tasks run in **Ponytail** (lazy senior dev) mode: the best code is the code never
written. Load the `ponytail` skill before implementing and follow it at the active level
(`lite`/`full`/`ultra`).

- Take the first option that fully works: skip unasked features/options/abstractions;
  reuse existing helpers/components/patterns; use the standard library/platform; keep
  values in the platform's shape; only then write the minimum code that works.
- **Never cut**: validation at trust boundaries, error handling that prevents data loss,
  security, accessibility, hardware calibration, or anything the user asked for.
- New non-trivial logic (branch, loop, parser, money, security, new script) leaves a small
  test or assert-based self-check. Know the limit? Mark it `shortcut: <limit>, <when to upgrade>`.
- Self-review uses `ponytail-review`; repo-wide cleanup uses `ponytail-audit`; shortcut
  ledger uses `ponytail-debt`; levels/help use `ponytail-help`.
- `/ponytail-task-to-pr` is manual-only (user invokes it by name): it waits for plan
  approval and never merges, so roadmap tasks still use `/claim-task` instead.

## Code flow and quality gates

1. Plan in 2–4 bullets (files + approach) before coding. One task = one vertical slice; no
   scope creep, no placeholder code, no debug leftovers.
2. Read the relevant source and tests before editing; verify graph/search results in source.
3. **Tests are mandatory.** Every acceptance criterion gets a test that fails before the
   change, plus edge cases (empty/error/limit/back-compat paths). Never skip or `.skip` a
   test to get green. Check coverage of changed modules (`bun test --coverage`). Unit tests
   stay deterministic and offline — no real network, clock, or external service dependencies.
4. **Gates must be clean including warnings** before reporting or merging:
   `bun run format:check`, `bun run typecheck`, `bun run lint`, `bun run test`,
   `bun run test:roadmap`, `bun run test:workflow`, `bun run todo check`,
   `bun audit --audit-level=high`.
5. **No suppressions.** Do not add `@ts-ignore`, `eslint-disable`, `any`, `--no-check` or
   relax compiler/lint config to silence a real error. Fix the root cause; if a suppression
   is truly unavoidable, use the narrowest form with a one-line reason.
6. **Reuse before building.** Use existing helpers, components, design tokens and patterns;
   prefer maintained standard libraries/platform features; hand-roll only when no maintained
   option fits. Add a dependency only with a concrete need — never for a few lines — and
   review its maintenance, license, bundle/install size, audit and lockfile impact.
7. **Performance.** Avoid needless work in hot paths (re-renders, allocations, queries, file
   reads, sync IO, O(n²) loops). Measure before optimizing and report before/after numbers
   when changing performance. Keep pure logic pure and testable.
8. **Errors and logs.** Handle expected failures explicitly; never swallow errors silently
   or leave `console.log`/debug output. User-facing error messages are clear; logs are
   structured enough to debug and contain no secrets or personal data.
9. **Accessibility and i18n.** Interactive controls have labels/roles, keyboard/touch targets
   and sufficient contrast; every user-facing string goes through the project's locale files
   (all shipped locales updated together), never hardcoded in one language.
10. **Small and obvious.** Prefer the shortest version that is still clear; delete dead code,
    unused props/state. If a diff grows with no user-visible benefit, shrink it.
11. **Comments** explain _why_ in one short plain line (workaround, compliance gate, ordering);
    never restate a name, narrate the next line, or write multi-line JSDoc on plain fields.
12. **Docs follow behaviour.** Update affected docs/store copy/config examples in the same
    task, including `.env.example` for every new/changed variable.
13. **Formatting:** one style for the whole repo (root `.prettierrc` + `.editorconfig`);
    `bun run format` fixes, `bun run format:check` verifies.
14. **Commit messages:** Conventional Commits — `<type>(<scope>): <subject>`. Allowed types:
    `build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test`; scope lowercase; subject
    ≤ 100 chars, no trailing period, no Title Case. Enforced by `.githooks/commit-msg` and CI.
15. **Self-review before push.** Read `git diff origin/main...HEAD` end to end:
    no unrelated files, no secrets, no debug leftovers, no TODOs for this task, generated
    files regenerated, lockfile reviewed, tests meaningful. Fix before pushing.
16. Reports to the user are short, in Vietnamese, no tables or diff dumps: what changed (by
    file/screen), gates actually run, residual risk/leftovers.

## Domain-Driven Design (DDD)

Apply DDD pragmatically — enforce the dependency rule and domain integrity in every codebase;
add tactical patterns (aggregates, domain events, CQRS) only where domain complexity earns it.

- **Ubiquitous language:** use the same domain terms in task Context, code, tests, API docs
  and UI copy; one term per concept (no synonyms across layers). Record terms in
  `GLOSSARY.md` (or the project guide/docs) and architecture decisions in `docs/adr/NNNN-*.md`
  as described by `domain-modeling`; update them when a term/decision changes.
- **Bounded contexts:** a model belongs to one context; never reuse another context's
  entities/tables directly. Integrate via explicit contracts, DTOs, events or an
  anti-corruption layer.
- **Layers and dependency rule (always):**
  - `domain` — entities, value objects, aggregates, domain services/events, repository
    interfaces. Pure: no framework, ORM, HTTP, UI, filesystem or env imports.
  - `application` — use cases/commands/queries orchestrating transactions, authorization
    and domain objects; no business rules duplicated here.
  - `infrastructure` — persistence, external APIs, messaging; implements domain ports.
  - `presentation` — UI/controllers/HTTP handlers; validate input, map DTOs/view models,
    never contain domain rules.
  - Dependencies point inward only: presentation → application → domain; infrastructure
    implements domain interfaces (dependency inversion).
- **Domain integrity:** invariants live inside entities/value objects/aggregates and are
  enforced in constructors/factory methods; reject invalid state early; avoid anemic models
  with scattered rules in controllers/services. Value objects validate and are immutable.
- **Repositories and persistence:** one repository per aggregate root, returning domain
  objects/collections; never leak ORM models, query builders or SQL into domain/application.
  Transaction boundaries live in the use-case layer.
- **DTOs and mapping:** API/UI/DTO shapes are separate from domain entities; map explicitly
  at boundaries. Persisted/serialized data is versioned and parsed defensively.
- **Domain events/side effects:** cross-context or async side effects go through explicit
  events with idempotent handlers, not hidden calls inside entities.
- **Testing:** domain logic is unit-tested without DB/UI/network (invariants + edge cases);
  use cases tested with fake/in-memory repositories; adapters covered by integration tests.
- **Keep it small:** for small scripts/UI-only projects, skip boilerplate aggregates/events,
  but still separate domain logic from I/O and follow the inward dependency rule.

## Memory (agentmemory)

Persistent project memory is provided by the `agentmemory` MCP server (`recall`, `remember`,
`memory_smart_search`, `memory_save`, `memory_sessions`); see the `agentmemory-*` skills for
tools/rest/hooks/config.

- **At the start of a non-trivial task:** call `memory_recall` / `memory_smart_search` with
  the task context to load past decisions, fixes, gotchas and user preferences before asking
  the user to repeat anything. Verify recalled facts against the current source.
- **Save durable facts** with `memory_save` (type: pattern/preference/architecture/bug/workflow/fact,
  searchable concepts): decisions and their reasons, fixes/gotchas, conventions, user preferences.
  Concise reusable facts — never transcripts.
- **Never store secrets or sensitive data**: tokens, keys, passwords, personal data, customer
  data, production dumps. If a memory contains them, delete/forget it.
- **Project scope:** keep memories tied to this project/context; do not leak another project's
  internal details. Prefer updating an outdated fact over piling duplicates.
- For task handoffs/continuation use `memory_sessions` / session summaries, and respect the
  user's "forget this" requests using the memory delete tools after confirmation.
- If the server is down or a memory tool fails, continue without blocking and say so; do not
  invent recalled facts.

## UI/UX work

For any interface work (new page/screen/component, redesign, design system, chart, UX review),
load the `ui-ux-pro-max` skill first and follow it (design-system search → style/color/typography
→ stack guidance before writing UI code). Pair it with the project's existing design tokens,
components and patterns; never introduce a competing palette, font or spacing system.

- Enforce accessibility: text contrast ≥ 4.5:1, labels/roles on every control, visible focus,
  keyboard/touch targets ≥ 44px, reduced-motion support, no color-only meaning.
- Cover states: loading, empty, error, disabled, long text, small/large screens, and dark/light
  themes when the project supports them.
- Every user-facing string goes through the project's locale files (all shipped locales).
- `ui-ux-pro-max` scripts need Python 3 only (standard library, offline); never install system
  packages automatically — ask the user, or fall back to the skill's quick-reference guidance.
- Related installed skills: `design-system`, `ui-styling`, `design-taste-frontend`,
  `frontend-design`, `brand`, `banner-design`, `slides`.

## Security and production safety

- **Never commit or print secrets**: `.env*` (except `.env.example`), private keys, keystores,
  certificates, tokens, passwords, credentials files, production data dumps. Local secret
  files stay gitignored. `.env.example` documents variable names only, never real values.
- **Never bypass safety nets**: no `--no-verify`, no skipping hooks/CI, no disabling auth,
  TLS verification, CORS, CSP or lint/type rules to "make it pass".
- **Validate at trust boundaries**: user input, API payloads, file uploads, query params and
  saved/persisted data (defensive parsing, fallbacks) are validated; database queries are
  parameterized; errors never leak stack traces or secrets to clients/logs.
- **Least privilege**: CI tokens use `permissions: contents: read`; do not broaden scopes,
  commit credentials, or expose ports/buckets publicly without an explicit request. Secrets
  live in env/secret stores, validated at startup — no insecure fallback defaults in prod.
- **No production side effects from tests or agents**: tests use fixtures/temp dirs, never
  real customer data or live services. Deploy/migrate/reset/destructive commands only when
  the user explicitly asks.
- **Dependencies**: commit the lockfile, keep audit clean of high/critical advisories, and do
  not run blind upgrades. Record any accepted advisory with a comment.
- **Tenant/data isolation**: authorize every read/write by owner/tenant id; never trust an id
  coming from the client without checking ownership. Never log tokens, passwords, or PII.
- **Data and schema changes**: additive, backward-compatible migrations first (expand →
  deploy → contract); no destructive column/table drop or data rewrite without explicit
  user confirmation, backup plan and rollback notes. Never run `migrate dev` against prod.
- **Supply chain**: GitHub Actions pinned by major version, `pull_request_target` never
  combined with untrusted checkout, `bun install --frozen-lockfile` in CI, no secrets in
  workflow files or logs.
- **Secret scanning**: `.githooks/pre-commit` and CI run `scripts/check-secrets.mjs`; if a
  secret was ever committed, rotate it — deleting the file is not enough.

## Roadmap / TODO workflow (`tasks/`)

Ideas and known work are captured as roadmap files so nothing is forgotten and
anyone (human or agent) can pick up the next open item.

- **Source of truth:** one file per task — `tasks/TODO-NNN.md` (TOML frontmatter
  between `+++` fences + markdown body with `## Context` and
  `## Acceptance criteria`). See `tasks/README.md`.
- **Generated:** `TODO.md` — a dashboard grouped by status. **Never hand-edit it**;
  run `bun run todo render`.
- **Statuses:** `open · wip · done · obsolete`. Priorities `P9` (highest) … `P1`.
  Buckets: `Correctness · Hardening · Prevention · Security · Performance ·
Architecture · Docs · Migration · Cleanup`.

```bash
bun run todo new --title "<idea>" --bucket Architecture --prio P5 --area "..."
bun run todo list                 # open items, highest priority first
bun run todo claim TODO-NNN       # status=wip, agent=$AGENT_ID (fallback: git user.name)
bun run todo claim TODO-NNN --steal --reason "..."
bun run todo done TODO-NNN --commit <hash>
bun run todo render               # regenerate TODO.md
bun run todo check                # gate: TODO.md fresh + frontmatter valid
bun run test:roadmap              # roadmap tooling tests
```

Rules:

- Capture immediately, **do not claim** on capture — `status = "open"`, `agent = ""`.
- One task per file, `id` always equals the filename; never reuse a number
  (mark abandoned work `obsolete` instead of deleting it).
- Claim before working; `done` only after the change is merged and every acceptance criterion
  is verified (tick `- [x]` only for verified items).
- Acceptance criteria are checkboxes `- [ ] **AC-1 —** …`; tick each only when the merged
  code/tests prove it. If an AC cannot be met, stop before merge and report.
- Slash commands / skills: `/create-task` (capture only, never commit or push) and
  `/claim-task` (own the task end-to-end).

## Installed agent skills

Use the relevant installed skill for the job: `ponytail` (smallest complete change),
`test-driven-development`, `security-and-hardening`, `code-review-and-quality`,
`doubt-driven-development` (high-stakes/adversarial check), `debugging-and-error-recovery`,
`git-workflow-and-versioning`, `observability-and-instrumentation`,
`performance-optimization`, `documentation-and-adrs`, `recall`/`remember` for decisions.
UI/UX tasks always start with `ui-ux-pro-max` (see the UI/UX work section). All coding tasks
run in `ponytail` mode (see the Ponytail mode section); `ponytail-review` backs self-review.
<!-- agent-workflow:end -->
