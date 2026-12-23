# Issue to merge: stages 4 to 8

## 4. Hidden scenarios

Skip for low risk. Otherwise, before any code, spawn one subagent on a different model
with the spec and nothing else. It writes three to six end-to-end scenarios for the
product's real users, whether people in a browser, callers of an API or CLI, or
developers using a library. Each scenario has where the user starts, what they do and
what they should see. It saves them to `scenarios.md` in the holdout folder,
`~/.claude/issue-to-merge-holdout/<owner>/<repo>/<issue>/`, apart from the state folder
and the log, and returns only the count. When that file already exists, this stage has
run: keep it.

Don't open that file or list the holdout folder, and never give its path, or the state
folder's, to an agent that writes code or tests. It
is a held-out set. The code is written without seeing it, so no test can be shaped to
pass it. Stage 9 hands it to the explorers only.

## 5. Design and tickets

Skip in one line unless the change adds a module, changes a data shape, an interface or a
route, or crosses package boundaries. Then spawn two or three designers at once, one on a
different model. Each proposes the smallest design that meets the spec, without code:
the files, the data shape, the seam and what gets deleted. Pick one in the main session,
graft what the others did better, and log why.

If the work needs more than one PR of about 400 changed lines, split it: one issue per
slice, a thin end-to-end slice first, each issue naming what blocks it. Run this skill
once per slice, in that order. Slices that don't block each other can run at the same
time, each in its own worktree.

## 6. The ladder

Before writing a line, walk the ladder and stop at the first rung that works:

1. Does it need to exist? Name what you skipped in one line.
2. Is it already in this repository? Use it the way the code around it does.
3. Is it in the platform or the standard library?
4. Is it in an installed dependency? Never add one for a few lines.
5. Can it be one line a reader gets at a glance?
6. Only then, the minimum code that works.

Never cut validation at trust boundaries, error handling that prevents data loss,
security or accessibility. Log the rung you stopped at.

## 7. Tests first, then code

Branch from the latest default branch, named the way the project names branches, in a
worktree of its own named after the issue, always, so other issues can run at the same
time. Set it up the way the project says, and don't share a port with another worktree.
Every later stage runs in that worktree.

- **Tests first.** Write the tests the criteria need, test behavior and not
  implementation, and see each fail for the right reason. Commit them alone, before the
  code, so the history proves they catch the problem.
- **One rule, one place.** Extend the test that already covers the behavior instead of
  adding a second one, and don't repeat a check another test makes. Every test committed
  runs on every PR from then on. Check the value, not only that something is there or how
  many times: a count passes on a wrong value too. Checks written only to see your own
  work, such as a script against the running product, stay out of the commit.
- **Code in small commits.** Make the tests pass without touching them. Run the touched
  tests and the typecheck or compiler before each next commit.
- **Mechanical changes apart.** Renames, formatting and moved files get their own commit.
- **Untestable changes.** A change no test can reach gets noted for the PR as checked by
  hand, with how.
- **Known shortcuts.** Record the limit and when to upgrade. Use a `shortcut:` comment
  where the project allows comments, otherwise an issue.
- **Decisions.** A decision the project records gets a new record, never an edit to an
  old one.

## 8. The deterministic gate

Run the done gate until it exits 0. Then run the tests once more from a clean state, with
retries off, to catch flakes. Fix the code, never the tests. If a test is wrong, fix it
in its own commit with the reason. Don't skip, loosen or quarantine a test to get green.

Formal models, property tests and fuzzers the project has are part of this gate. A
high-risk change to concurrent or stateful logic with no such check gets an issue
proposing one.
