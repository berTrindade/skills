# Issue to merge: stage 15

## 15. Turn mistakes into checks

Read the decision log. For each mistake that happened twice in this run, or that a person
corrected, propose the strongest fix that would have stopped it, in this order: the
code's structure, a type, a lint rule, a check in the done gate, a test, and a line in
the agent instructions last. Each proposal names the real mistake its check would have
failed on, and proves it: run the check against the commit or diff that had the mistake,
and quote the failure. A check that would have passed there isn't proposed. Open one
issue per proposal, and one per shortcut taken, outside this PR, and
list them in the final reply. A run that stops at the stage 13 gate does this stage
before it stops, and doesn't repeat it after stage 14. When it ends, add a `stage 15 done`
row to the log with the PR and the issues it opened. If the log already has that row for
this PR, don't run it again: list those issues.
