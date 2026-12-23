---
name: spec
description: Runs issue-to-merge stages 1 to 3 alone, intake, triage and risk, and the spec with its gate. Use to run one part of the flow, or to pick up where an earlier run stopped.
disable-model-invocation: true
argument-hint: "[issue number | task in one sentence]"
---

# Issue to merge: spec

Runs stages 1 to 3 of issue-to-merge: intake, triage and risk, and the spec with its gate. `/issue-to-merge:run` runs all
fifteen stages. Each command finds where the last one stopped from the issue, its PR and
the issue's state folder, so they can run in different sessions.

1. Read `${CLAUDE_PLUGIN_ROOT}/shared/rules.md` to the end, and learn the project's contract as it says.
2. Read `${CLAUDE_PLUGIN_ROOT}/shared/spec.md` to the end. Use stage 1 to find the issue and its PRs. If the issue already has a PR this plugin opened, don't resume at the stage stage 1 names: say which command comes next for that PR, and stop.
3. Run stages 1 to 3. On a rerun, stage 3 reuses the spec already posted.
4. Stop after stage 3. End with what this run did, then the next command: `/issue-to-merge:build <issue>` once the gate passes or the spec is approved. When it stops at the gate, say where the person answers.
