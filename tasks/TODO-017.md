+++
id = "TODO-017"
title = "Triage node-forge high advisories from bun audit"
status = "done"
prio = "P7"
bucket = "Security"
area = "dependencies"
agent = "Vileyy"
commit = "e4aebd6"
created = "2026-12-30"
updated = "2026-12-30"
+++

# TODO-017 · Triage node-forge high advisories from bun audit

## Context

`bun audit --audit-level=high` reports 10 high advisories in `node-forge@1.4.4`, pulled in via
`expo > @expo/cli > node-forge` (Expo CLI tooling, not imported by app code or the web/native
bundle). The advisories were accepted as pre-existing in 1.0.10, but AGENTS.md requires audit
clean of high/critical or a documented acceptance.

## Acceptance criteria

- [x] **AC-1 —** Check whether a fixed `node-forge` version (e.g. `>=1.5.0`) is available and
      compatible with `@expo/cli`; if yes, update through Expo's expected dependency path /
      overrides and `bun audit --audit-level=high` is clean.
- [x] **AC-2 —** If no upstream fix is compatible, record the accepted advisories with rationale
      (tooling-only transitive path, not shipped in app bundles), advisory IDs and a review date
      in `store/play-release-checklist.md` and/or project docs.
- [x] **AC-3 —** Confirm the app bundles do not include `node-forge` (inspect Expo web export /
      native build metadata if feasible) and note the evidence.
- [x] **AC-4 —** `bun run check` and `bun run test:e2e` pass; no unmaintained override that
      breaks `expo` CLI commands.

## Notes

- Do not silence the audit or weaken `--audit-level=high`; accepted risk must be explicit.
- If the only fix is an Expo SDK major upgrade, split that out as a separate task.

## Resolution

- `bun update node-forge` resolved `node-forge@1.6.0` through the existing `^1.4.0` ranges of
  `@expo/cli` and `@expo/code-signing-certificates`; no override or `package.json` change needed.
- AC-2 not triggered: a compatible upstream fix exists, so no risk acceptance was recorded.
- AC-3 evidence (2026-12-30): `grep` for `node-forge` / `forge.pki` / `NodeForge` found no
  matches in fresh `expo export --platform web` and `--platform android` outputs.
