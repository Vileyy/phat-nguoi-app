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
```

## 4. Commands (run before saying "done")

```bash
bun run check          # lint + typecheck + format:check + unit tests  (the gate)
bun run test           # Jest unit tests
bun run test:e2e       # Playwright (starts expo web on :8081 by itself, use CI=1)
bun run lint           # eslint (warnings are failures in review)
bun run typecheck      # tsc --noEmit
bun run format         # prettier --write .
bunx expo-doctor       # dependency/config health — must be 20/20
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
   detail. No empty flash: server and client must render the same first frame (see §11).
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

## 7. Data source — do not guess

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

## 8. Tests

- Unit (`test/**/*.test.ts`, Jest, node env): plate formatting/validation, `apiBaseUrl`, the lookup
  cache/dedupe/error mapping, the API route (cache, stale, 403 retry, mapping, 400/502), penalty
  data integrity. Mock `fetch`; never hit the network.
- E2E (`e2e/*.spec.ts`, Playwright, mobile viewport 390×844): home, result, detail, tab navigation,
  caching (no second API call), retry/error, plus `ux.spec.ts` (font/tap-target/overflow gate).
- E2E is hermetic: `mockLookupApi` intercepts `/api/lookup*` with fixtures. No real network.
- Tests must not depend on execution order or wall-clock time.

## 9. Git & commit rules

1. **Never commit when a coding task finishes** unless the user explicitly says "commit" / "push".
   Leave the tree dirty, then report in Vietnamese by file/screen.
2. Conventional Commits (`commitlint` + husky): `<type>(<scope>): <subject>`, types
   `build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test`, subject ≤ 100 chars, lowercase,
   no trailing period.
3. Pre-commit runs unit tests + `lint-staged` (eslint --fix, prettier, typecheck). Never bypass with
   `--no-verify`; fix the failure.
4. Before push: `git fetch origin` → rebase on `origin/main` (or `master`) → re-run
   `bun run check` and `bun run test:e2e` → push. Use `--force-with-lease` only after a rebase
   rewrote already-pushed commits.
5. Never commit `.env*`, keystores, `dist/`, `node_modules/`.

## 10. Deploy

```bash
bun run deploy:web                                     # expo export web + eas-cli deploy --prod
bunx eas-cli build -p android --profile preview         # APK for testers
bunx eas-cli build -p android --profile production      # AAB for Play Console
```

API routes ship with the web deploy; there is no separate backend. After deploy, verify
`https://phatnguoi247.expo.app/api/lookup?plate=49A89074&type=car` returns 200 with violations.

## 11. Known pitfalls — do not repeat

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

## 12. Next work (do not skip ahead)

1. Release build verification on a real Android device (TalkBack, font scale 1.3/1.5).
2. Fine table: verify penalty amounts against the current Nghị định before each release.
3. Play Console: privacy policy, Data safety, store assets (see the deployment checklist).
4. Optional: haptics on lookup, skeleton instead of spinner.
