---
name: watch
description: Runs issue-to-merge stage 14 alone, following the deploy after the merge. Use to run one part of the flow, or to pick up where an earlier run stopped.
disable-model-invocation: true
argument-hint: "[merged PR or issue number]"
---

# Issue to merge: watch

Runs stage 14 of issue-to-merge: following the deploy after the merge. `/issue-to-merge:run` runs all fifteen
stages. Each command finds where the last one stopped from the issue, its PR and the
issue's state folder, so they can run in different sessions.

1. Read `${CLAUDE_PLUGIN_ROOT}/shared/rules.md` to the end, and learn the project's contract as it says.
2. Read stage 1 in `${CLAUDE_PLUGIN_ROOT}/shared/spec.md` and use it only to find the issue, its spec and its PR. Don't resume at the stage it names.
3. The PR is merged. If not, say to run `/issue-to-merge:merge <PR>` and stop.
4. Read `${CLAUDE_PLUGIN_ROOT}/shared/watch.md` to the end and run stage 14. Then run stage 15 from `${CLAUDE_PLUGIN_ROOT}/shared/learn.md`, unless the log shows it already ran for this PR.
5. Stop after stage 14, and end with what this run did and the next command: Nothing, unless stage 14 opened issues: each goes back to `/issue-to-merge:spec <issue>`.
