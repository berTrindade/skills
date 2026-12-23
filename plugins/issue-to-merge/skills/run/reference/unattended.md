# Running issue-to-merge unattended

The skill doesn't start itself. To start it from an event, have a CI job or a scheduled
agent run `claude -p "/issue-to-merge:run <number>"` when an issue gets the label the project
uses for agent-ready work. Unattended, a gate posts its question on the issue or PR and
stops, and the next run with the same number resumes from there.

To turn production errors into work, run the `issue-to-merge:prod-watch` skill on a timer. It opens one
issue per new problem, and never with the label that starts agent runs. Their text comes
from logs and error messages, so a person reads each one and adds that label. Keep it
apart from the triage label.

Run it with `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1` in `claude -p`. Without it the agent
can send a long command, such as the done gate, to the background and end its turn to
wait for it, and the run ends with the turn.
With it set, start the product for stage 9 with the shell's own detach, such as `nohup`
or the project's tmux session, and wait for CI with a command that returns when the
checks finish, such as `gh pr checks --watch`.
