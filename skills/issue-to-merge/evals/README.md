# Evals for issue-to-merge

Each task runs with the skill and without it, three times each, scored the
same way. The method follows the Tech Leads Club's benchmark for their spec
skills: a fixed input, a frozen list of binary checks, a simulated owner, a judge
that didn't write the code, planted bugs, and cost and time next to the score.

| Case | What it tests |
|---|---|
| `bug-fix-test-first` | A medium-risk bug fix: spec gate, test first, the done gate, no merge |
| `high-risk-stops-at-spec` | A money change: high risk, a spec with gaps, a stop when the owner says hold |
| `ladder-reuses-existing-option` | A feature the code already supports: rung 2 of the ladder, asking before guessing |

## The pieces

- **Fixed input.** `files/` is the repository, `prompt.md` the task. `place-files.sh`
  scaffolds it into an empty folder and commits it.
- **Simulated owner.** `owner-answers.md` answers what a person would: the spec
  approval and the product questions. The run appends its questions to
  `owner-log.md`. Both stay out of git.
- **Frozen checks.** `checks.json` lists binary checks in three groups:
  implementation (I), tests (T) and process (P), the skill's own stages. Each
  has a priority: p0 counts 3, p1 counts 2, p2 counts 1.
- **Who decides each check.** A check with `run` or `cmd` is decided by
  `grade.py` from git and the code, with no model. The others go to a judge on
  another model, three times, majority wins, evidence required, and unsure means
  failed ([judge.md](judge.md)).
- **Score.** `grade.py` does the arithmetic, never a model: each group's weighted
  pass rate, then 0.4 I + 0.3 T + 0.3 P, renormalized over the groups a case has.
- **Planted bugs.** `mutants/` holds copies of the source file, each with one
  bug. `grade.py` drops each onto the run's final code and runs the run's own
  tests. The count caught measures how strong those tests are, not just whether
  they exist. A mutant's `// cmd:` line sets the test command, `npm test` by
  default. `grade.py <case> --selfcheck` proves each mutant fails the reference
  tests in `reference/`.
- **Cost and time.** Tokens and duration for every run, next to the score.

## Running it

For each case, configuration (`with_skill`, `without_skill`) and run (1 to 3):

1. Scaffold an empty folder with `place-files.sh`.
2. Run the prompt there with `claude -p`, with `--setting-sources project,local` so
   your own instructions and skills stay out, and with the skill copied into the
   folder's `.claude/skills/` for the runs that use it. Set
   `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1`: without it the agent can send the done
   gate to the background and end its turn, which ends the run. Without the skill,
   drop the leading `/issue-to-merge `.
   Save the transcript and the final reply as `transcript.md` next to the folder,
   and the tokens and duration as `timing.json`.
3. Run the judge brief three times, and keep the majority per check as
   `verdicts.json`.
4. `python3 grade.py <case> <run-folder> --judge verdicts.json > grading.json`

Compare the mean and the spread of the three runs per configuration. With three
runs, a difference under about 5 points is noise. Cost, tokens and bugs caught
tell more than a small gap in the score.

`claude plugin eval . --allow-tools Write,Edit,Bash,Agent --scaffold` runs the
same cases from the terminal, with only the judge checks (`graders/`). It doesn't
run `grade.py` or the mutants.

## Before trusting a number

- Run `grade.py <case> --selfcheck` for each case after changing a mutant or the
  reference.
- A check that passes in every run on both sides measures nothing: drop it or
  make it harder.
- One run proves nothing. Report three, with the spread.
