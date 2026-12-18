# Tasks (roadmap-as-data)

One file per task: `tasks/TODO-NNN.md`. `TODO.md` is **generated** — never edit it by hand.

## Lifecycle

| Status     | Meaning                                                            |
| ---------- | ------------------------------------------------------------------ |
| `open`     | Captured idea or known work. Anyone may claim it.                  |
| `wip`      | Claimed by an `agent`; `commit = "WIP"` until it lands.            |
| `done`     | Shipped; `commit` holds the merge/PR commit hash.                  |
| `obsolete` | Dropped on purpose (keep it for the trail, don't delete the file). |

Priorities: `P9` (highest) … `P1` (lowest). Buckets: see `scripts/roadmap.mjs`.

## Commands

```bash
bun run todo new --title "Fix offline saved copy banner" --prio P7 --bucket Correctness
bun run todo list                 # open tasks, sorted by priority
bun run todo list --status all
bun run todo claim TODO-001       # status=wip, agent=$AGENT_ID (or git user.name)
bun run todo claim TODO-001 --steal --reason "owner is away"
bun run todo done TODO-001 --commit <hash>
bun run todo render               # regenerate TODO.md
bun run todo check                # fail if TODO.md is stale or a task is invalid
bun run test:roadmap              # tooling unit tests
```

`--git` also commits the roadmap files (`chore(todo): ...`); use it only when the
user explicitly asked to commit, or follow the `/claim-task` skill which handles the
commit/push/feature-branch/merge/done loop.

## Capture a task or idea

1. `bun run todo new --title "<idea>" …` — the body template has `## Context` and `## Acceptance criteria`.
2. Fill the context, leave `status = "open"`, do **not** claim it.
3. Run `bunx prettier --write tasks/TODO-NNN.md TODO.md`, then `bun run todo check` and
   `bun run test:roadmap`.
4. Leave the roadmap files uncommitted when capturing from `/create-task`; commit them
   with the feature/idea PR or when the user asks.

When you start work via OpenCode:

- `/create-task <idea>` — capture only (`status = "open"`), never commit or push; reply
  with a short title + content summary.
- `/claim-task TODO-NNN` — claim (`wip`, push `main`), branch
  `feature/TODO-NNN-<slug>`, implement + test (`bun run check`, `bun run test:e2e`,
  `bunx expo-doctor`), push, wait CI, merge to `main`, delete the branch, then verify/tick
  every acceptance criterion (`- [x]`) before `done` + push `main`. Full steps:
  `.opencode/skills/claim-task/SKILL.md`.

## Rules

- Never hand-edit `TODO.md`; run `bun run todo render`.
- Never reuse a TODO number, even for an abandoned idea — mark it `obsolete`.
- Keep `id` equal to the filename.
- Every push follows the repo push workflow (`git fetch origin` → rebase `origin/main` →
  re-run gates → push); resolve a `TODO.md` conflict by taking main's copy and re-running
  `bun run todo render`.
- Unit tests for the tooling: `bun run test:roadmap` (also part of `bun run check`).
