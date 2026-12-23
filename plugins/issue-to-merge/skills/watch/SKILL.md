---
name: watch
description: Runs issue-to-merge stage 14 alone, following the deploy after the merge. Use to run one part of the flow, or to pick up where an earlier run stopped.
disable-model-invocation: true
argument-hint: "[merged PR or issue number]"
---

# Issue to merge: watch

Runs stage 14 of issue-to-merge: following the deploy after the merge. `/issue-to-merge:run` runs all
fifteen stages. Each command finds where the last one stopped from the issue, its PR and
the issue's state folder, so they can run in different sessions.

1. Read `${CLAUDE_PLUGIN_ROOT}/shared/rules.md` to the end, and learn the project's contract as it says.
2. Read stage 1 in `${CLAUDE_PLUGIN_ROOT}/shared/spec.md` and use it only to find the issue, its spec and its PR. Don't resume at the stage it names. Take the kind, the risk and whether it is small from stage 2's row in the log. If the row is missing, run stage 2 from that file again.
3. The PR is merged. If not, say to run `/issue-to-merge:merge <PR>` and stop.
4. Read `${CLAUDE_PLUGIN_ROOT}/shared/watch.md` to the end and run stage 14. Then read `${CLAUDE_PLUGIN_ROOT}/shared/learn.md` and run stage 15 as it says.
5. Stop after stage 14. End with what this run did, then the next command: none, unless stage 14 opened issues: each goes back to `/issue-to-merge:spec <issue>`.
