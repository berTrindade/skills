# Issue to merge: stages 1 to 3

## 1. Intake

The work lives in an issue, and the same number carries it from start to finish. The task
comes as one of these:

- **An issue number:** read it with its comments, open or closed. Find its PRs: the ones
  that close it, then any whose body or branch names it. Continue only a PR this skill
  opened, one with the collapsed `Spec` section of stage 11, and ask before touching any
  other. Open PRs come first. One: continue it. Read its spec from the body, read the
  comments on both the issue and the PR, keep appending to the issue's log, and resume at stage 12.
  Several: stop and ask which one. With no open PR and a merged one, resume at stage 14.
  PRs closed without a merge are history, not work to continue: start fresh and link
  them. A closed issue with no merged PR: stop and ask whether it is still wanted.
- **A PR number:** find the issue it closes and continue as above. A PR that closes no
  issue is the one exception: its body holds the spec, and its gates and questions go on
  the PR.
- **A sentence:** open an issue with it, in the project's issue format, and continue with
  that number. If an issue can't be opened, because there is no tracker or no permission,
  say so and use the sentence as the task: the spec and its gate go in the reply, and the
  PR from stage 11 is the number to run again.

Production errors come in as issues too: the `issue-to-merge:prod-watch` skill opens them. To start
runs from an event or a schedule, without anyone typing, read
[unattended.md](unattended.md).

## 2. Triage and risk

Say what kind of work it is: bug, feature, refactor, docs or chore. Check that it isn't a
duplicate, and that it is still wanted. Then set the risk, using the project's tiers if
it has them, and the higher tier when unsure:

- **Low:** nothing runs differently. Docs, decision records, tests only, comments,
  typos.
- **High:** anything that stores, sends or protects data or money. Auth, payments,
  migrations, a public API or schema, secrets and config, infrastructure, CI workflows
  and the done gate itself, concurrency, or anything a formal model covers.
- **Medium:** everything else.

Then say whether it is **small**: low or medium risk, one concern, under about 50
changed lines outside tests, and no new module, route, data shape or dependency. A small
change takes the short path: stage 4 is skipped, stage 9 is checked by the main session
alone, and stage 12 runs one round. Every other stage, its gates included, stays. Each
extra stage costs time and money, and on a small change it rarely finds what the tests,
the done gate and one review missed. Check the call again once the spec exists. If the
work grows past small, go back to the full path from the stage you are in. Once code
exists, stage 4 stays skipped, since its scenarios must be written before the code, and
the PR says so.

Log the kind, the risk, whether it is small, and a one-line reason.

## 3. Spec

On a rerun of an issue whose spec is already posted, reuse the latest posted spec and the
replies under it, and run `issue-to-merge:write-spec` again only if a `[GAP]` is still unanswered. A reply
from someone with write access to the repository, answering the gaps or saying go, is
the approval.

Otherwise run the `issue-to-merge:write-spec` skill with `return`, and with `post` when there is an issue.
Without one, the spec goes in the reply. It asks the code first, then writes the goal,
checkable acceptance criteria, what is out of scope, and the unknowns as `[GAP]` or
`[ASSUMPTION]`.

Its arguments also name where the person answers, when the invoking prompt said, and end
with "then continue at the issue-to-merge stage 3 gate in this turn": that text is what is
in front of you when `issue-to-merge:write-spec` finishes.
What `issue-to-merge:write-spec` returns is this stage's input, not the reply: go on to the gate in the
same turn.

**Gate.** For medium or high risk, or any `[GAP]`, stop until a person approves the spec
on the issue, or in the reply when there is none. When the invoking prompt names where
the person answers, such as a file or a channel, ask there and read the answer there.
That answer is the approval, or the hold. Low risk with only assumptions goes
on, and the PR lists them. A task too vague for checkable criteria stops here with the
questions `issue-to-merge:write-spec` returned.
