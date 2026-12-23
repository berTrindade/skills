# Issue to merge: stages 11 and 12

## 11. PR with evidence

Before the first push, scan the branch's diff for secrets, such as keys, tokens, private
keys and env files, and stop if one is there. Rebase onto the latest default branch and
run stage 8 again if anything changed. Then push and open the PR as a draft, in the project's PR format and with its PR skill. Either
way, put `Closes #<issue>` in the body when there is an issue, so a later run finds the PR
from it. Add the spec from stage 3 (goal, criteria, out of scope, assumptions) at the
end, under a collapsed `Spec` section. A resumed run reads it from there. If the project
has no PR format, use this body:

- **Size:** files, lines added and removed, what is mechanical. **Reading order:** the
  one to three places where the risk is.
- **Summary:** one or two sentences, then the smallest view that makes the point, such
  as a call tree or a `diff` sketch.
- **Evidence:** before and after, as test output, screenshots or video.
- **Risk:** the tier and why, whether it can be rolled back cheaply, and what breaks if
  it goes wrong.

## 12. Review rounds

Run the `issue-to-merge:proven-review` skill on the PR, with the risk, the project's `rounds` (one on the
short path from stage 2, unless the project sets `rounds`), and this extra check after
each fix: stage 8, then, when users see the change, what stage 9 asks for that version. It
runs fresh panels of required reviewers, a spec reviewer and an adversary on different
models, keeps only proven findings, gives each a verdict, has a second agent check the
dismissals, and fixes and pushes between rounds. Save its report as `review-<PR>.md` in
the issue's state folder, with the PR's number, for stage 13.
