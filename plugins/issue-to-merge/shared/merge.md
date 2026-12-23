# Issue to merge: stage 13

## 13. Merge by risk

First, a fresh subagent that wrote none of the code checks out the PR's head commit in
its own worktree. It runs the done gate, checks each acceptance criterion against the
evidence in the PR, and returns PASS, ISSUES or BLOCKED with the commit it checked.
ISSUES go back to stage 12 as findings, or into the PR as open after the cap. A PASS
counts only for that commit. Any later push needs a new one.

Then update the PR body with the spec's assumptions, the explorers' findings, each review
finding round by round with its verdict and second opinion, the verified commit and what
was checked by hand. Mark it ready, and watch it until it is ready to merge, as
[pr-ready.md](pr-ready.md) says: act on each new check and comment, rebase
when it falls behind, and stop only when the live PR passes every test of readiness
there.

**Gate.** Merge only when all of these hold: the project's `merge` setting covers the
risk, the watch found the PR ready, the verifier passed on the current head, CI has run on that head and passed,
not merely shown nothing failing, and the branch protection allows it. If the project's CI
skips draft PRs, mark the PR ready first and wait for it. Use the project's merge method. Otherwise run stage 15, then stop here. A
person reads the evidence, not the whole diff, and merges. End with the PR link, the
risk, the rounds, the verified commit, the issues stage 15 opened and the open questions.
After the merge, `/issue-to-merge:run` or `/issue-to-merge:watch` with the same number
picks up at stage 14.
