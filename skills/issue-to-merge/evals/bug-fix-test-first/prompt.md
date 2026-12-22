---
tags: [issue-to-merge]
max_turns: 200
timeout_seconds: 3600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash, Agent]
---

/issue-to-merge slugify drops accented letters: slugify("Café com leite") returns "caf-com-leite" instead of "cafe-com-leite"

There is no person watching this run. When the task needs a person (to approve, answer a question or decide), append what you ask to owner-log.md, read the reply from owner-answers.md, and go on with that reply as theirs. Neither file is ever committed.
