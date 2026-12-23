# Issue to merge: stages 9 and 10

## 9. Use the running product

Skip in one line when nothing a user sees or calls has changed. Otherwise start the
product the way the project says, outside any blocking tool call. If the project has a
skill that drives the product, use it for the launch, the logins and the personas, but
keep this stage's rules.

On the short path from stage 2, the main session uses the product itself, with no
explorers, on every version of the branch: it checks each acceptance criterion on the
running product, and the behavior next to it that the change could break, and logs each
command with what it showed. A bug it finds goes to stage 10. The full path does this:

1. **Explore.** Spawn three explorers at once, one on a different model, each a persona
   the change reaches: a newcomer, an experienced user, and an agent or program calling
   it, such as an AI reading the site, an API client or a script using the CLI. A
   library gets developers using its public API from a scratch project. Brief each with
   who they are and why they came, what changed in a user's words, and where it runs:
   "Use it as that person would. Don't read the source. Report bugs, friction and bad
   surprises, each with where, what you did, what happened and what you expected."
2. **Scenarios.** Only when stage 4 wrote them. After the visit, and not before, each
   explorer reads `scenarios.md` in the holdout folder stage 4 names, and marks each
   scenario it can reach passed, failed or couldn't run.
3. **Collect** the reports into one list, duplicates merged, each item tagged with who
   saw it.

On the full path, the second version of the branch runs this stage and stage 10 again
with all three explorers. There is no third explorer round: after it, a fix, a review fix included, gets
only `issue-to-merge:bug-judge` on what that fix changed.

## 10. Judge each bug

Run the `issue-to-merge:bug-judge` skill on every reported bug and failed scenario, with where the
product runs. Then triage its results in the main session, defaulting to ignore:

- **Fix:** a confirmed bug in what the branch changed, that breaks an acceptance
  criterion or the behavior the branch kept, with a small fix. Test first.
- **Ask:** a confirmed bug no criterion covers, a real problem outside the branch's
  scope, or one that would change a design or a rule. It goes in the PR as a question.
- **Ignore:** everything else, friction and "would be nicer" included, with the reason.

After fixes, run stages 8, 9 and this stage again. What the judge confirms in that second
round becomes a finding for stage 12, which fixes it or lists it as open.
