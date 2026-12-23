# issue-to-merge in a project

An illustrative walk through one project. The project, the issue and the findings are
made up to show how the stages play out. This is not a recorded run.

## The project

`shop-api` is a TypeScript HTTP API with a small admin web page. Its `npm run check`
runs the typecheck, lint and the tests. The only setup is a section in `AGENTS.md`:

```md
## issue-to-merge

- merge: low
- risk: high src/billing/, src/auth/, migrations/
- rounds: 3
```

`merge: low` lets docs-only work merge on its own. The `risk: high` line marks the paths
that always need a person, whatever the change looks like. Everything else, such as the
done gate, the PR template and the reviewers, comes from the files the project already
has.

## A medium-risk task

Issue #42: "Admins need to export orders as CSV."

```txt
/issue-to-merge:run 42
```

| Stage | What happens |
|---|---|
| Rules | It reads `AGENTS.md`, CI and the PR template. The done gate is `npm run check`, and `merge: low` is on. |
| 1-2 | It reads #42 and finds no duplicate. The task is a feature at medium risk: a new route that reads orders but doesn't write them. |
| 3 | `/issue-to-merge:write-spec` answers from the code what it can, such as the existing auth middleware. It writes the spec: three criteria, a `[GAP]` asking whether refunded orders are included, and an `[ASSUMPTION]` for UTF-8 with a header row. It posts the spec on #42 and stops. |
| You | You reply on #42: "include refunds, as a negative total". You run `/issue-to-merge:run 42` again. |
| 4 | Another model writes five scenarios from the spec alone, such as "an admin exports an empty month". It returns only the path and the count. |
| 5 | Skipped. The route follows the existing `/orders` pattern and crosses no boundary. |
| 6 | The ladder stops at rung 4: `csv-stringify` is already a dependency. |
| 7 | One `test:` commit with four failing tests, then the route in two small commits. |
| 8 | `npm run check` passes, and so does a clean rerun. |
| 9 | Three explorers try it: a new admin in the browser, a finance lead, and a script calling the API. The script reports that a customer name with a comma breaks the columns, and one scenario fails the same way. |
| 10 | `/issue-to-merge:bug-judge` sends a judge on another model, which reproduces the comma bug and confirms it. You get a failing test, then a fix. The second round finds nothing new. |
| 11 | A draft PR with the spec collapsed at the end, test output before and after, and a sample CSV. |
| 12 | `/issue-to-merge:proven-review`, round 1: the adversary proves a 500 error on a month with 50,000 orders by running a script. Fixed by streaming the response. The spec reviewer flags a sort order nobody asked for, and it is dismissed with the issue comment as evidence. A second agent agrees with the dismissal. Round 2 finds nothing. |
| 13 | A fresh verifier checks out the head commit and returns PASS. The risk is medium, so the run stops. It also does stage 15 now and opens one issue: "lint: forbid manual CSV joins". The PR is ready for you. |
| You | You read the evidence and the review log, not the whole diff, and merge. |
| 14 | Optional: `/issue-to-merge:run 42` again runs `/issue-to-merge:prod-watch`, which follows the deploy, calls the production endpoint once as a read-only explorer, and checks the error tracker for ten minutes. |

You spent about five minutes over the whole task: one answer on the issue and one merge.

## A low-risk task

Issue #57: "Typo in the README install step."

The risk is low, so stages 4, 5 and 9 are skipped and the spec doesn't wait for you. After
one review round and a verifier PASS on the head commit, all of stage 13's conditions
hold: low risk, `merge: low`, CI ran on that commit and branch protection allows it. So
it merges on its own. The final reply names the merged commit.

## Production errors

Run on a schedule, `/issue-to-merge:prod-watch` reads the error tracker the project names:

```txt
/issue-to-merge:prod-watch since: 24h
```

Suppose it finds "TypeError in GET /orders/export since 14:02". It searches the open
issues, finds no match, and opens #61 with the stack trace, the first time seen and a
guess of medium risk. Then `/issue-to-merge:run 61` starts from there.

## With a staging environment

Suppose `shop-api` merges into staging and ships to production on a `v*` tag. One more
section in `AGENTS.md` says so:

```md
## prod-watch

- environments: staging on merge to main, production on tag v*
- staging allows writes with test accounts
```

Now stage 14 watches staging: it reads the smoke tests the pipeline ran there, exports a
CSV with a test admin, and reads the errors. Production waits for a person, who approves
the deploy in the CI's environment protection and tags `v1.8`. Then:

```txt
/issue-to-merge:prod-watch v1.8
```

It lists the PRs in `v1.8` since `v1.7`, warns if a commit in it never passed staging,
follows the production deploy, uses the export once with reads only, and opens an issue
for any new error, naming the suspect commit the error tracker points to.

## Unattended

The skill doesn't start itself. One way to start it is a CI job that runs when an issue
gets a label, sketched here for GitHub Actions:

```yaml
on:
  issues:
    types: [labeled]
jobs:
  agent:
    if: github.event.label.name == 'ready-for-agent'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npx @anthropic-ai/claude-code -p "/issue-to-merge:run ${{ github.event.issue.number }}"
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

Install the skill in that environment, and decide what the job may run and push before
turning it on. The gates still hold: at medium or high risk it posts the spec on the issue
and stops, and the next run picks it up.
