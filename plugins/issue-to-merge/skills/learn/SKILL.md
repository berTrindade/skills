---
name: learn
description: Runs issue-to-merge stage 15 alone, turning repeated mistakes into checks. Use to run one part of the flow, or to pick up where an earlier run stopped.
disable-model-invocation: true
argument-hint: "[issue or PR number]"
---

# Issue to merge: learn

Runs stage 15 of issue-to-merge: turning repeated mistakes into checks. `/issue-to-merge:run` runs all
fifteen stages. Each command finds where the last one stopped from the issue, its PR and
the issue's state folder, so they can run in different sessions.

1. Read `${CLAUDE_PLUGIN_ROOT}/shared/rules.md` to the end, and learn the project's contract as it says.
2. Read stage 1 in `${CLAUDE_PLUGIN_ROOT}/shared/spec.md` and use it only to find the issue, its spec and its PR. Don't resume at the stage it names. Take the kind, the risk and whether it is small from stage 2's row in the log. If the row is missing, run stage 2 from that file again.
3. The issue's log exists in its state folder. Without it, use what the PR body summarizes, and say the log was missing.
4. Read `${CLAUDE_PLUGIN_ROOT}/shared/learn.md` to the end and run stage 15.
5. Stop after stage 15. End with what this run did, then the next command: the issues it opened, each a new `/issue-to-merge:spec <issue>`.
