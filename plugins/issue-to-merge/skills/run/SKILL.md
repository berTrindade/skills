---
name: run
description: Takes one issue or task to a proven, merge-ready pull request in any repository, in fifteen stages gated by risk.
disable-model-invocation: true
argument-hint: "[issue or PR number | task in one sentence]"
---

# Issue to merge

Fifteen stages from a task to a merged change and back. Agents settle what can be
proven, and people decide what matters. Trust is built bottom up: deterministic checks
first, then the running product, then a model's judgment for what is left.

## How to run it

The stages live in the plugin's shared folder, so each stage's text is written once. Read
these files in order, each to the end before acting on it, and follow them as if their
text were here:

1. `${CLAUDE_PLUGIN_ROOT}/shared/rules.md`
2. `${CLAUDE_PLUGIN_ROOT}/shared/spec.md`
3. `${CLAUDE_PLUGIN_ROOT}/shared/build.md`
4. `${CLAUDE_PLUGIN_ROOT}/shared/explore.md`
5. `${CLAUDE_PLUGIN_ROOT}/shared/review.md`
6. `${CLAUDE_PLUGIN_ROOT}/shared/merge.md`
7. `${CLAUDE_PLUGIN_ROOT}/shared/watch.md`
8. `${CLAUDE_PLUGIN_ROOT}/shared/learn.md`

`rules.md` holds the ground rules and what to learn about the project before stage 1. The
others hold the stages, from intake to turning mistakes into checks.
