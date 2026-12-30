+++
id = "TODO-017"
title = "Triage node-forge high advisories from bun audit"
status = "wip"
prio = "P7"
bucket = "Security"
area = "dependencies"
agent = "Vileyy"
commit = "WIP"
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

- [ ] **AC-1 —** Check whether a fixed `node-forge` version (e.g. `>=1.5.0`) is available and
      compatible with `@expo/cli`; if yes, update through Expo's expected dependency path /
      overrides and `bun audit --audit-level=high` is clean.
- [ ] **AC-2 —** If no upstream fix is compatible, record the accepted advisories with rationale
      (tooling-only transitive path, not shipped in app bundles), advisory IDs and a review date
      in `store/play-release-checklist.md` and/or project docs.
- [ ] **AC-3 —** Confirm the app bundles do not include `node-forge` (inspect Expo web export /
      native build metadata if feasible) and note the evidence.
- [ ] **AC-4 —** `bun run check` and `bun run test:e2e` pass; no unmaintained override that
      breaks `expo` CLI commands.

## Notes

- Do not silence the audit or weaken `--audit-level=high`; accepted risk must be explicit.
- If the only fix is an Expo SDK major upgrade, split that out as a separate task.
