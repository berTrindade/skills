---
name: spec
description: Runs issue-to-merge stages 1 to 3 alone, intake, triage and risk, and the spec with its gate. Use to run one part of the flow, or to pick up where an earlier run stopped.
disable-model-invocation: true
argument-hint: "[issue number | task in one sentence]"
---

# Issue to merge: spec

Runs stages 1 to 3 of issue-to-merge: intake, triage and risk, and the spec with its gate. `/issue-to-merge:run` runs all fifteen
stages. Each command finds where the last one stopped from the issue, its PR and the
issue's state folder, so they can run in different sessions.

1. Read `${CLAUDE_PLUGIN_ROOT}/shared/rules.md` to the end, and learn the project's contract as it says.
2. Read `${CLAUDE_PLUGIN_ROOT}/shared/spec.md` to the end and run stages 1 to 3. On a rerun, stage 3 reuses the spec already posted.
3. Stop after stage 3, and end with what this run did and the next command: When the gate passes, or the spec is approved, `/issue-to-merge:build <issue>`. When it stops at the gate, say where the person answers.
