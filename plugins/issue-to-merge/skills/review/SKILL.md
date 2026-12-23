---
name: review
description: Runs issue-to-merge stages 11 and 12 alone, the PR with its evidence and the review rounds. Use to run one part of the flow, or to pick up where an earlier run stopped.
disable-model-invocation: true
argument-hint: "[issue or PR number]"
---

# Issue to merge: review

Runs stages 11 and 12 of issue-to-merge: the PR with its evidence and the review rounds. `/issue-to-merge:run` runs all
fifteen stages. Each command finds where the last one stopped from the issue, its PR and
the issue's state folder, so they can run in different sessions.

1. Read `${CLAUDE_PLUGIN_ROOT}/shared/rules.md` to the end, and learn the project's contract as it says.
2. Read stage 1 in `${CLAUDE_PLUGIN_ROOT}/shared/spec.md` and use it only to find the issue, its spec and its PR. Don't resume at the stage it names. Take the kind, the risk and whether it is small from stage 2's row in the log. If the row is missing, run stage 2 from that file again.
3. The issue's branch passes the done gate. If there is no branch, say to run `/issue-to-merge:build <issue>` and stop. When the PR already exists, skip stage 11.
4. Read `${CLAUDE_PLUGIN_ROOT}/shared/review.md` to the end and run stages 11 and 12. Stage 12's extra check after each fix is stage 8 in `${CLAUDE_PLUGIN_ROOT}/shared/build.md`, then stage 9 in `${CLAUDE_PLUGIN_ROOT}/shared/explore.md` when users see the change.
5. Stop after stage 12. End with what this run did, then the next command: `/issue-to-merge:merge <PR>`.
