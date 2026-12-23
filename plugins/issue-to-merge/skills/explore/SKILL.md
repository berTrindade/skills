---
name: explore
description: Runs issue-to-merge stages 9 and 10 alone, using the running product and judging each bug. Use to run one part of the flow, or to pick up where an earlier run stopped.
disable-model-invocation: true
argument-hint: "[issue number]"
---

# Issue to merge: explore

Runs stages 9 and 10 of issue-to-merge: using the running product and judging each bug. `/issue-to-merge:run` runs all
fifteen stages. Each command finds where the last one stopped from the issue, its PR and
the issue's state folder, so they can run in different sessions.

1. Read `${CLAUDE_PLUGIN_ROOT}/shared/rules.md` to the end, and learn the project's contract as it says.
2. Read stage 1 in `${CLAUDE_PLUGIN_ROOT}/shared/spec.md` and use it only to find the issue, its spec and its PR. Don't resume at the stage it names. Take the kind, the risk and whether it is small from stage 2's row in the log. If the row is missing, run stage 2 from that file again.
3. The issue's branch exists in its worktree with the code, and the done gate passes on it. If there is no branch, say to run `/issue-to-merge:build <issue>` and stop.
4. Read `${CLAUDE_PLUGIN_ROOT}/shared/explore.md` to the end and run stages 9 and 10. A fix goes test first, as stage 7 in `${CLAUDE_PLUGIN_ROOT}/shared/build.md` says, then stage 8 in that file.
5. Stop after stage 10. End with what this run did, then the next command: `/issue-to-merge:review <issue>`.
