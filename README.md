<p align="center">
  <img src=".github/assets/icon.png" width="120" alt="Phạt Nguội 24/7 app icon" />
</p>

<h1 align="center">Phạt Nguội 24/7</h1>

<p align="center">
  <strong>Check your traffic fines in one tap.</strong><br />
  An Expo app that looks up Vietnamese traffic fines by licence plate — cars, motorbikes and electric motorbikes. Free, no sign-in, and designed for users aged 50+.
</p>

<p align="center">
  <a href="https://github.com/Vileyy/phat-nguoi-app/actions/workflows/ci.yml"><img src="https://github.com/Vileyy/phat-nguoi-app/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <img src="https://img.shields.io/badge/Expo-SDK%2058-000020?style=flat-square&logo=expo&logoColor=white" alt="Expo SDK 58" />
  <img src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?style=flat-square&logo=react&logoColor=white" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript strict" />
  <img src="https://img.shields.io/badge/Bun-1.4-f472b6?style=flat-square&logo=bun&logoColor=white" alt="Bun 1.4" />
  <img src="https://img.shields.io/badge/platform-web%20%2B%20Android-3DDC84?style=flat-square&logo=android&logoColor=white" alt="Web and Android" />
</p>

---

## Features

| Area              | What you get                                                                                                                      |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Lookup**        | Plate input that upper-cases as you type, accepts `29a-123.45` or `29A12345`, car / motorbike / e-bike                            |
| **Results**       | Violation list with published date, per-plate server cache (10 min) and client cache (2 min)                                      |
| **Detail**        | Time, behaviour, location, handling unit, hotline and a link to the original CSGT announcement                                    |
| **Offline**       | Last lookup kept on device for 7 days, shown with a "saved copy" banner when the network is down                                  |
| **Resilience**    | 20 s request timeout, route-level `ErrorBoundary`, invalid/missing plate screens — no blank screens                               |
| **Accessibility** | Body text ≥ 16 px, tap targets ≥ 44 px, 4.5:1 contrast, labels always visible, live regions                                       |
| **Legal**         | "Reference only" note and the official CSGT portal link on home, result, detail, info and privacy                                 |
| **Regulations**   | Verified traffic regulation updates on Info with official source links; local reminder at 08:00 VN on effective date (native app) |

## Stack

| Layer    | Technology                                                                                         |
| -------- | -------------------------------------------------------------------------------------------------- |
| App      | Expo SDK 58, Expo Router, React Native 0.88, React 19.3, TypeScript strict                         |
| API      | In-app server route `src/app/api/lookup+api.ts` (nonce refresh, 10 min cache, 24 h stale fallback) |
| Storage  | In-memory client cache (2 min) + AsyncStorage snapshot (7 days)                                    |
| Testing  | Jest + ts-jest (unit), Playwright (e2e, mobile viewport 390×844)                                   |
| Tooling  | Bun 1.4, ESLint, Prettier, Husky, lint-staged, commitlint                                          |
| Delivery | Expo Hosting (web + API) and EAS Build for Android                                                 |

## Screens

| Route      | Content                                            |
| ---------- | -------------------------------------------------- |
| `/`        | Plate input and vehicle type picker                |
| `/result`  | Violations found for the plate                     |
| `/detail`  | One violation in full detail                       |
| `/fines`   | Reference fine table (Decree 168/2024)             |
| `/info`    | How to look up, data sources, official portal link |
| `/privacy` | Privacy policy, also public at `/privacy` on web   |

Try plate `49A89074` (car, 2 violations).

## Repository layout

```text
src/
├── app/            expo-router routes, incl. api/lookup+api.ts (server route)
├── components/     Screen, BottomNav, TopBar, ViolationCard, AppIcon, AppCrash
├── constants/      Palette, spacing, vehicle types
├── data/           reference fine table
├── lib/            plate/date formatting, apiBaseUrl, query param helper
├── services/       API client, in-memory cache, offline snapshot
└── types/          shared types
test/               unit tests (mirror of src/)
e2e/                Playwright flows + elderly-UX gate
tasks/              roadmap task files TODO-NNN.md (source of truth) + README
TODO.md             generated roadmap dashboard (never hand-edit)
.opencode/          slash commands + skills: create-task, claim-task
scripts/            icons, screenshots, roadmap tooling
```

## Getting started

Requirements: Bun 1.4+, Node 22+ (runtime for Metro/Jest) and Expo Go or a development build on a device.

```bash
bun install
bunx expo start            # iOS / Android
bunx expo start --web      # web at http://localhost:8081
```

## Commands

| Command                | What it does                                                      |
| ---------------------- | ----------------------------------------------------------------- |
| `bun run check`        | Lint + typecheck + format + unit + roadmap checks                 |
| `bun run test`         | Jest unit tests                                                   |
| `bun run test:e2e`     | Playwright flows and UX gate (starts Expo Web)                    |
| `bun run test:roadmap` | Roadmap tooling tests                                             |
| `bun run todo <cmd>`   | Roadmap tasks (`new`, `list`, `claim`, `done`, `render`, `check`) |
| `bun run lint`         | ESLint                                                            |
| `bun run typecheck`    | TypeScript, no emit                                               |
| `bun run format`       | Prettier across the repo                                          |
| `bunx expo-doctor`     | Dependency and config health (must be 20/20)                      |
| `bun run icons`        | Regenerate launcher/splash/favicon icons from SVG                 |

## Quality gates

- **Pre-commit** (Husky, installed by `bun install`) — unit tests, then ESLint, Prettier and TypeScript on staged files.
- **CI** on pull requests and pushes to `main` / `feature/**` — lint, typecheck, format check, unit tests, roadmap checks and the Playwright suite.
- **Commit messages** follow Conventional Commits and are checked by commitlint.
- **UX gate** (`e2e/ux.spec.ts`) fails the build on text under 13 px, tap targets under 44 px or horizontal overflow at 320 px.
- **Roadmap** — tasks live in `tasks/TODO-NNN.md`; `TODO.md` is generated (`bun run todo render`); use `/create-task` and `/claim-task` in OpenCode per `AGENTS.md` §7.

## Request flow

```text
Expo  →  GET /api/lookup?plate=…&type=…   (same origin on web, EXPO_PUBLIC_API_URL on device)
      →  server route: nonce (20 min) → upstream lookup
      →  cache per plate+type (10 min); on failure serve the 24 h copy with stale: true
      →  client: in-memory cache (2 min) + AsyncStorage snapshot (7 days) for offline
```

Invalid plate returns `400 invalid_plate`; an unreachable upstream returns `502 upstream_unavailable` with a Vietnamese message the UI shows as-is.

## Deployment

| Component       | Address                                  |
| --------------- | ---------------------------------------- |
| Web + API route | https://phatnguoi247.expo.app            |
| Lookup API      | https://phatnguoi247.expo.app/api/lookup |

```bash
bun run deploy:web                                  # export web + deploy to Expo Hosting
bunx eas-cli build -p android --profile preview     # APK for testers
bunx eas-cli build -p android --profile production  # AAB for Google Play
```

## Data and legal notes

- Data is aggregated from public CSGT announcements published on vnetraffic.org. The official Cục CSGT portal requires level-2 authentication and exposes no public API, so results can lag a few days.
- Results are for reference only and do not replace the official fine notice. Every result screen keeps the disclaimer and the official portal link.
- The app needs no account, stores no lookup history on the server, and only sends the plate to the lookup route.

## Documentation

- [AGENTS.md](AGENTS.md) — stack, conventions, UX rules, commands, roadmap workflow and known pitfalls.
- [TODO.md](TODO.md) — generated task roadmap; source of truth is `tasks/TODO-NNN.md`.
