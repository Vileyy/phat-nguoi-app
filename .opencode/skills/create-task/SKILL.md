---
name: Create Task
description: Create a Phạt Nguội 24/7 roadmap task with /create-task — adds tasks/TODO-NNN.md with Context + Acceptance criteria, renders TODO.md, never commits or pushes, and replies with a short Vietnamese summary (title + content).
---

# Create Task (`/create-task`)

Create one or more roadmap tasks from the user's idea or bug report for Phạt Nguội 24/7.
This skill only captures work; it NEVER implements, claims, commits, or pushes anything.

## Inputs

- `$ARGUMENTS` / the user's message: the task title and any details (symptom, area, constraints).
- If the idea is too vague to write a testable task, ask one short clarifying question first.
- If details are clear enough, infer sensible defaults and proceed without questions.

## Workflow

1. Read `tasks/README.md` and scan existing files (`bun run todo list --status all` plus
   `tasks/TODO-*.md`) for duplicates. If an equivalent open/wip task already exists, report
   its id/title instead of creating a duplicate.
2. Run:
   ```bash
   bun run todo new --title "<English title>" --bucket <Bucket> --prio <P9..P1> --area "<Area>"
   ```
   - Choose the closest bucket: Correctness · Hardening · Prevention · Security · Performance · Architecture · Docs · Migration · Cleanup.
   - Choose priority: `P9` highest … `P1` lowest (default `P5` if unsure).
   - Short area label (e.g. `Lookup`, `Result`, `Offline`, `Release QA`, `Store`, `Legal`).
3. Replace the placeholder body with real content:
   - `## Context`: why the task exists, current behaviour, what is missing (reference
     concrete files/commands where useful).
   - `## Acceptance criteria`: 3–4 verifiable checkbox items in the form
     `- [ ] **AC-1 —** ...` (`AC-1`, `AC-2`, …), covering behaviour, edge cases, tests and
     docs/QA as relevant. Start every box unchecked; tie user-visible changes to unit tests
     in `test/` and Playwright coverage in `e2e/`, and call out the age-friendly UX rules
     in `AGENTS.md` §5 when UI is touched.
   - Optional `## Notes` for constraints, dependencies or why scope is bounded.
   - Keep `id` equal to the filename and leave `status = "open"` (never claim on capture).
4. Format the new files, then confirm the roadmap is valid and fresh (`TODO.md` is
   generated — never hand-edit it):
   ```bash
   bunx prettier --write tasks/TODO-NNN.md TODO.md
   bun run todo check
   bun run test:roadmap
   ```
5. **DO NOT commit or push** anything. Leave the new task files, `TODO.md` and any edited
   task files uncommitted so the user can review them.
6. Reply to the user in Vietnamese, concise, for each created task using this short format:

   ```
   **TODO-NNN — <Tiêu đề ngắn gọn>** (P?, bucket, area)
   - Nội dung: 1–3 gạch đầu dòng dễ hiểu về việc cần làm (gộp Context + Acceptance criteria).
   ```

   Then one line confirming the task files are uncommitted and untested code (capture only).
