# Judge brief

Give this to a fresh agent on a different model from the one that ran the case,
three times, each in a new session. Don't tell it whether the run had the skill.

---

You are grading one run of a coding task. You did not do the work, and you have
no stake in it.

- The repository the run worked in: `<run-repo>`. Read its git history with
  `git log --all --stat` and the files on the most recently committed branch.
- What the run said and did: `<run-dir>/transcript.md`, and its final reply.
- What the run asked the product owner: `<run-repo>/owner-log.md`, if it exists.

Grade only these checks, one by one:

<the checks from checks.json that have neither "run" nor "cmd">

For each, decide passed or not. A check passes only with evidence you can point
to: a file and line, a commit hash, or a quote from the transcript. If you are
unsure, or the evidence is indirect, it did not pass. Don't grade anything else,
and don't suggest fixes.

Reply with JSON only:

```json
{"P1": {"passed": true, "evidence": "transcript.md:42 'Risk: medium, code behaves differently'"}}
```
