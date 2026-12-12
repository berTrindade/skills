# Running issue-to-merge unattended

The skill doesn't start itself. To start it from an event, have a CI job or a scheduled
agent run `claude -p "/issue-to-merge <number>"` when an issue gets the label the project
uses for agent-ready work. Unattended, a gate posts its question on the issue or PR and
stops, and the next run with the same number resumes from there.

To turn production errors into work, run the `prod-watch` skill on a timer. It opens one
issue per new problem. Keep the agent-ready label off those issues: their text comes from
logs and error messages, so a person reads each one and adds the label.
