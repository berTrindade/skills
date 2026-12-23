---
name: build
description: Runs issue-to-merge stages 4 to 8 alone, hidden scenarios, design, the ladder, tests first and the done gate. Use to run one part of the flow, or to pick up where an earlier run stopped.
disable-model-invocation: true
argument-hint: "[issue number]"
---

# Issue to merge: build

Runs stages 4 to 8 of issue-to-merge: hidden scenarios, design, the ladder, tests first and the done gate. `/issue-to-merge:run` runs all fifteen
stages. Each command finds where the last one stopped from the issue, its PR and the
issue's state folder, so they can run in different sessions.

1. Read `${CLAUDE_PLUGIN_ROOT}/shared/rules.md` to the end, and learn the project's contract as it says.
2. Read stage 1 in `${CLAUDE_PLUGIN_ROOT}/shared/spec.md` and use it only to find the issue, its spec and its PR. Don't resume at the stage it names.
3. The issue has a spec posted by stage 3, and it passed the stage 3 gate: approved by a person, or low risk with only assumptions. If not, say to run `/issue-to-merge:spec <issue>` and stop. Take the risk and whether it is small from stage 2's row in the log.
4. Read `${CLAUDE_PLUGIN_ROOT}/shared/build.md` to the end and run stages 4 to 8.
5. Stop after stage 8, and end with what this run did and the next command: `/issue-to-merge:explore <issue>` when users see or call what changed, otherwise `/issue-to-merge:review <issue>`.
