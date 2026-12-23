# Skills

Claude Code skills I made and use.

## Install

In Claude Code, add the marketplace and install the plugins you want:

```txt
/plugin marketplace add berTrindade/skills
/plugin install issue-to-merge@bertrindade
/plugin install bernardo@bertrindade
```

`issue-to-merge` holds the fifteen stages and the four skills they call. `bernardo` holds `sketch-lesson`. Each command takes its plugin's name as a prefix, such as `/issue-to-merge:run` or `/bernardo:sketch-lesson`.

Install `issue-to-merge` as a plugin, not with `npx skills`: its skills call each other by their plugin names. `sketch-lesson` also installs on its own with `npx skills add berTrindade/skills`.

**Coming from the `bernardo` plugin?** `issue-to-merge` and the four skills it calls moved out of it. `/bernardo:issue-to-merge` is now `/issue-to-merge:run`, and `/bernardo:write-spec`, `/bernardo:bug-judge`, `/bernardo:proven-review` and `/bernardo:prod-watch` are now `/issue-to-merge:write-spec` and so on. Install the `issue-to-merge` plugin, then update any instruction file or CI job that names the old commands.

## [`issue-to-merge`](plugins/issue-to-merge)

Hand it an issue and it takes the task to a pull request, in any repository. It moves through fifteen stages, and each one has to prove what it did before the next begins. Risk decides where a person steps in.

```txt
/issue-to-merge:run 123
/issue-to-merge:run add a CSV export to the reports page
```

A sentence becomes an issue first. Run it again with the same number, the issue's or its PR's, and it picks up where it stopped.

### One stage at a time

Each group of stages is also a command of its own, for when you want to stop between them or run them in different sessions. Each one finds where the last stopped from the issue, its PR and a state folder per issue in `~/.claude/issue-to-merge/`, and ends with the next command to run.

| Command | Stages | Starts from |
|---|---|---|
| `/issue-to-merge:spec 123` | 1–3: intake, triage and risk, the spec and its gate | an issue or a sentence |
| `/issue-to-merge:build 123` | 4–8: hidden scenarios, design, the ladder, tests first, the done gate | an approved spec |
| `/issue-to-merge:explore 123` | 9–10: use the running product, judge each bug | the issue's branch, green |
| `/issue-to-merge:review 123` | 11–12: the PR with evidence, the review rounds | the issue's branch, green |
| `/issue-to-merge:merge 318` | 13: the verifier, the watch until ready, the merge by risk | the reviewed PR |
| `/issue-to-merge:watch 318` | 14: follow the deploy | the merged PR |
| `/issue-to-merge:learn 318` | 15: repeated mistakes become checks | the issue's log |

```mermaid
flowchart TD
  subgraph intake["Start"]
    S0["Learn the project's rules"] --> S1["1. Intake: an issue, or a sentence that becomes one"]
    S1 --> S2["2. Triage and set the risk"]
  end
  subgraph before["Before the code"]
    S3{{"3. Spec, with /issue-to-merge:write-spec"}} --> S4["4. Hidden scenarios, written blind"]
    S4 --> S5["5. Design and tickets, across boundaries only"]
  end
  subgraph code["The code"]
    S6["6. The ladder: does it need to exist?"] --> S7["7. Failing tests first, then code"]
  end
  subgraph proof["The proof"]
    S8["8. The done gate, twice"] --> S9["9. Three explorers use the product"]
    S9 --> S10["10. Judge each bug, with /issue-to-merge:bug-judge"]
  end
  subgraph review["The review"]
    S11["11. Draft PR with evidence"] --> S12["12. Review rounds, with /issue-to-merge:proven-review"]
  end
  subgraph ship["Merge and after"]
    S13{{"13. Verify the exact commit, watch the PR until ready, merge by risk"}} -- merged --> S14["14. Watch the deploy, with /issue-to-merge:prod-watch"]
    S14 --> S15["15. Repeated mistakes become checks"]
    S13 -- waits for a person --> S15
  end
  S2 --> S3
  S5 --> S6
  S7 --> S8
  S8 -- fails --> S7
  S10 -- fix, test first --> S8
  S10 --> S11
  S12 -- fix and push --> S8
  S12 --> S13
  S13 -- issues found --> S12
  S14 -- new problem --> S1
  S15 -- one issue per check --> S1
  W["/issue-to-merge:prod-watch on a schedule"] --> S1
  classDef person fill:#fbece5,stroke:#b4441c,color:#14161a
  class S3,S13 person
```

Hexagons are where a person can step in: approving the spec for medium or high risk, and the merge. Arrows going back are the loops.

1. **Before any code:** it first learns your repo's rules, and works in a worktree of its own so other issues can run at the same time. It then sets a risk and interrogates the task into a spec. It also has another model write test scenarios that the code never sees.
2. **The code:** it asks whether the code needs to exist at all. Then it writes failing tests first and passes your done gate.
3. **The proof:** three agents use the running product as a newcomer, an expert and a program would. A separate judge tries to disprove every bug they report.
4. **The review:** it opens the PR with evidence and runs up to three rounds of fresh review on more than one model. A finding counts only with a run that proves it, and a second agent checks every dismissal.
5. **The merge:** a verifier that wrote none of the code checks the exact commit. Then it watches the PR, fixing each new failure and answering each comment, until the live PR is ready: up to date, mergeable and green on that commit. A person merges, unless your project lets work merge on its own with `merge: low`, or `merge: medium` for low and medium risk.
6. **Afterwards:** it turns repeated mistakes into checks. Run it again after the merge and it watches the first environment the merge reaches. Promotion to production stays with a person or the pipeline, and `/issue-to-merge:prod-watch` watches the release and turns production errors into issues.

It takes its commands, reviewers and PR format from your `AGENTS.md`, `CLAUDE.md`, CI and templates. The stages bring together ideas from:

- [Matt Pocock's skills](https://github.com/mattpocock/skills): the interrogated plan, specs and tickets, test first, the spec reviewer
- [Ponytail](https://github.com/DietrichGebert/ponytail): the ladder and the fresh reviewer each round
- [qualiow](https://github.com/willcoliveira/qualiow-exploratory-testing-skills): the gaps and assumptions in the spec, and the bug judge
- [pstack](https://github.com/cursor/plugins/tree/main/pstack): proven findings, mixed model panels, the exact-patch verifier, and mistakes turned into checks
- [tstack](https://github.com/t3dotgg/tstack): the secret scan before the push, the watch, and the test of readiness
- [StrongDM's software factory](https://factory.strongdm.ai/): hidden scenarios
- [Warp's software factories](https://www.warp.dev/blog/adopting-the-software-factory-model-crawl-walk-run): risk tiers, and production feeding triage

[See it in a project](docs/issue-to-merge-example.md): one setting in `AGENTS.md`, a medium-risk feature, a low-risk fix that merges itself, and production errors turned into issues.

### The parts, on their own

Four of the stages are skills you can also run alone. `/issue-to-merge:run` calls them in order.

| Skill | What it does alone | Example |
|---|---|---|
| [`write-spec`](plugins/issue-to-merge/skills/write-spec) | Turns a vague task into goal, checkable criteria, scope and marked unknowns, after asking the code first | `/issue-to-merge:write-spec 42` |
| [`bug-judge`](plugins/issue-to-merge/skills/bug-judge) | Has a judge on another model try to disprove each reported bug before anyone fixes it | `/issue-to-merge:bug-judge #88 https://staging.example.com` |
| [`proven-review`](plugins/issue-to-merge/skills/proven-review) | Reviews a PR in fresh multi-model rounds where only proven findings count, fixing between rounds or only reporting | `/issue-to-merge:proven-review 17 report` |
| [`prod-watch`](plugins/issue-to-merge/skills/prod-watch) | Follows a merge or a release through its environments, or reads production errors on a schedule, and opens one issue per new problem | `/issue-to-merge:prod-watch v1.8` |

## [`sketch-lesson`](skills/sketch-lesson)

Learn how something works from a cast of hand-drawn characters. A database is a notebook, a service is a referee in a top hat, and the story is what goes wrong between them. You get a narrated film of 2 to 4 minutes, drawn live by one pen.

The finished drawing is also the player: click any scene to watch it.

[![Ana says "I'm winning!" while the notebook already shows Ben's lower bid, then the words "lost update" are drawn](docs/sketch-lesson.gif)](https://cdn.jsdelivr.net/gh/berTrindade/skills@main/docs/sketch-lesson.mp4)

**[Watch 30 seconds with sound](https://cdn.jsdelivr.net/gh/berTrindade/skills@main/docs/sketch-lesson.mp4).** Two people bid in the same millisecond, and the lower bid overwrites the higher one.

### Use

You need Node 18 or newer, ffmpeg and [uv](https://docs.astral.sh/uv/). The first run downloads the voice and the video tools.

```txt
/bernardo:sketch-lesson what is a race condition
/bernardo:sketch-lesson https://example.com/an-article
```

It works from a topic, a link, a PDF or code. Claude picks the cast, writes the play, records the voice, draws the scenes, checks them and films it. Everything goes to `~/Documents/sketch-lessons/<name>/`. Open `watch.html` there.

The voice is [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), which is free and runs on your machine.

### Credits

The first version was built on [`video-lesson`](https://github.com/YudiG12/ganeko-skills/tree/main/skills/beta/video-lesson) by [Yudi Ganeko](https://github.com/YudiG12). It has since been rewritten.

Videos render with [Remotion](https://www.remotion.dev/license), which is free for individuals and companies of up to 3 people. Shantell Sans is under the SIL Open Font License and Comic Mono is under MIT.

[MIT license](LICENSE).
