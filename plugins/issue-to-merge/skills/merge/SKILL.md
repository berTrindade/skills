---
name: merge
description: Runs issue-to-merge stage 13 alone, the verifier, the watch until ready, and the merge by risk. Use to run one part of the flow, or to pick up where an earlier run stopped.
disable-model-invocation: true
argument-hint: "[PR or issue number]"
---

# Issue to merge: merge

Runs stage 13 of issue-to-merge: the verifier, the watch until ready, and the merge by risk. `/issue-to-merge:run` runs all
fifteen stages. Each command finds where the last one stopped from the issue, its PR and
the issue's state folder, so they can run in different sessions.

1. Read `${CLAUDE_PLUGIN_ROOT}/shared/rules.md` to the end, and learn the project's contract as it says.
2. Read stage 1 in `${CLAUDE_PLUGIN_ROOT}/shared/spec.md` and use it only to find the issue, its spec and its PR. Don't resume at the stage it names. Take the kind, the risk and whether it is small from stage 2's row in the log. If the row is missing, run stage 2 from that file again.
3. There is an open PR this plugin opened, with the collapsed `Spec` section of stage 11, and the issue's state folder holds `review-<PR>.md` for this PR's number. If not, say to run `/issue-to-merge:review <issue>` and stop.
4. Read `${CLAUDE_PLUGIN_ROOT}/shared/merge.md` to the end and run stage 13. It names stage 15 for a run that stops at the gate: that is `${CLAUDE_PLUGIN_ROOT}/shared/learn.md`.
5. Stop after stage 13. End with what this run did, then the next command: `/issue-to-merge:watch <PR>` after the merge.
