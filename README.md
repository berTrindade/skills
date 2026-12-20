# Skills

Claude Code skills I made and use.

## Install

```sh
npx skills add berTrindade/skills
```

Or, in Claude Code, install them as a plugin:

```txt
/plugin marketplace add berTrindade/skills
/plugin install bernardo@bertrindade
```

Pick one. As a plugin, each command takes the `bernardo:` prefix, such as `/bernardo:issue-to-merge`.

## [`issue-to-merge`](skills/issue-to-merge)

Hand it an issue and it takes the task to a pull request, in any repository. It moves through fifteen stages, and each one has to prove what it did before the next begins. Risk decides where a person steps in.

```txt
/issue-to-merge 123
/issue-to-merge add a CSV export to the reports page
```

A sentence becomes an issue first. Run it again with the same number, the issue's or its PR's, and it picks up where it stopped.

```mermaid
flowchart TD
  subgraph intake["Start"]
    S0["Learn the project's rules"] --> S1["1. Intake: an issue, or a sentence that becomes one"]
    S1 --> S2["2. Triage and set the risk"]
  end
  subgraph before["Before the code"]
    S3{{"3. Spec, with /write-spec"}} --> S4["4. Hidden scenarios, written blind"]
    S4 --> S5["5. Design and tickets, across boundaries only"]
  end
  subgraph code["The code"]
    S6["6. The ladder: does it need to exist?"] --> S7["7. Failing tests first, then code"]
  end
  subgraph proof["The proof"]
    S8["8. The done gate, twice"] --> S9["9. Three explorers use the product"]
    S9 --> S10["10. Judge each bug, with /bug-judge"]
  end
  subgraph review["The review"]
    S11["11. Draft PR with evidence"] --> S12["12. Review rounds, with /proven-review"]
  end
  subgraph ship["Merge and after"]
    S13{{"13. Verify the exact commit, watch the PR until ready, merge by risk"}} -- merged --> S14["14. Watch the deploy, with /prod-watch"]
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
  W["/prod-watch on a schedule"] --> S1
  classDef person fill:#fbece5,stroke:#b4441c,color:#14161a
  class S3,S13 person
```

Hexagons are where a person can step in: approving the spec for medium or high risk, and the merge. Arrows going back are the loops.

1. **Before any code:** it first learns your repo's rules, and works in a worktree of its own so other issues can run at the same time. It then sets a risk and interrogates the task into a spec. It also has another model write test scenarios that the code never sees.
2. **The code:** it asks whether the code needs to exist at all. Then it writes failing tests first and passes your done gate.
3. **The proof:** three agents use the running product as a newcomer, an expert and a program would. A separate judge tries to disprove every bug they report.
4. **The review:** it opens the PR with evidence and runs up to three rounds of fresh review on more than one model. A finding counts only with a run that proves it, and a second agent checks every dismissal.
5. **The merge:** a verifier that wrote none of the code checks the exact commit. Then it watches the PR, fixing each new failure and answering each comment, until the live PR is ready: up to date, mergeable and green on that commit. A person merges, unless your project lets work merge on its own with `merge: low`, or `merge: medium` for low and medium risk.
6. **Afterwards:** it turns repeated mistakes into checks. Run it again after the merge and it watches the first environment the merge reaches. Promotion to production stays with a person or the pipeline, and `/prod-watch` watches the release and turns production errors into issues.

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

Four of the stages are skills you can also run alone. `issue-to-merge` calls them in order.

| Skill | What it does alone | Example |
|---|---|---|
| [`write-spec`](skills/write-spec) | Turns a vague task into goal, checkable criteria, scope and marked unknowns, after asking the code first | `/write-spec 42` |
| [`bug-judge`](skills/bug-judge) | Has a judge on another model try to disprove each reported bug before anyone fixes it | `/bug-judge #88 https://staging.example.com` |
| [`proven-review`](skills/proven-review) | Reviews a PR in fresh multi-model rounds where only proven findings count, fixing between rounds or only reporting | `/proven-review 17 report` |
| [`prod-watch`](skills/prod-watch) | Follows a merge or a release through its environments, or reads production errors on a schedule, and opens one issue per new problem | `/prod-watch v1.8` |

## [`sketch-lesson`](skills/sketch-lesson)

Learn how something works from a cast of hand-drawn characters. A database is a notebook, a service is a referee in a top hat, and the story is what goes wrong between them. You get a narrated film of 2 to 4 minutes, drawn live by one pen.

The finished drawing is also the player: click any scene to watch it.

[![Ana says "I'm winning!" while the notebook already shows Ben's lower bid, then the words "lost update" are drawn](docs/sketch-lesson.gif)](https://cdn.jsdelivr.net/gh/berTrindade/skills@main/docs/sketch-lesson.mp4)

**[Watch 30 seconds with sound](https://cdn.jsdelivr.net/gh/berTrindade/skills@main/docs/sketch-lesson.mp4).** Two people bid in the same millisecond, and the lower bid overwrites the higher one.

### Use

You need Node 18 or newer, ffmpeg and [uv](https://docs.astral.sh/uv/). The first run downloads the voice and the video tools.

```txt
/sketch-lesson what is a race condition
/sketch-lesson https://example.com/an-article
```

It works from a topic, a link, a PDF or code. Claude picks the cast, writes the play, records the voice, draws the scenes, checks them and films it. Everything goes to `~/Documents/sketch-lessons/<name>/`. Open `watch.html` there.

The voice is [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), which is free and runs on your machine.

### Credits

The first version was built on [`video-lesson`](https://github.com/YudiG12/ganeko-skills/tree/main/skills/beta/video-lesson) by [Yudi Ganeko](https://github.com/YudiG12). It has since been rewritten.

Videos render with [Remotion](https://www.remotion.dev/license), which is free for individuals and companies of up to 3 people. Shantell Sans is under the SIL Open Font License and Comic Mono is under MIT.

[MIT license](LICENSE).
