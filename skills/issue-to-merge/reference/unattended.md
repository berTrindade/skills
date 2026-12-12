# Running issue-to-merge unattended

## Watch mode, on a schedule

`/issue-to-merge watch` runs the `prod-watch` skill on its schedule form: it reads the
errors and metrics the project names, and opens one issue per new problem, which feeds
stage 1. It changes no code.

## Starting from an event

The skill doesn't start itself. To start it from an event, have a CI job or a scheduled
agent run `claude -p "/issue-to-merge <issue>"` when an issue gets the label the project
uses for agent-ready work, and run watch mode on a timer. Unattended, a gate posts its
question on the issue or PR and stops, and the next run resumes from the PR.
