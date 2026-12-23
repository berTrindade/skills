"""Checks the plugin's files point at each other correctly. Run: python3 -m unittest discover plugins/issue-to-merge/tests"""
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SHARED = ROOT / "shared"
STAGE_FILES = ["rules", "spec", "build", "explore", "review", "merge", "watch", "learn"]
PLUGIN_REF = re.compile(r"\$\{CLAUDE_PLUGIN_ROOT\}/([^\s`)]+)")
MD_LINK = re.compile(r"\]\(([^)#\s]+\.md)\)")


def markdown_files():
    return sorted(p for p in ROOT.rglob("*.md") if "evals" not in p.parts)


class Layout(unittest.TestCase):
    def test_each_stage_is_written_once_in_shared(self):
        headings = [h for f in sorted(SHARED.glob("*.md"))
                    for h in re.findall(r"^## (\d+)\. ", f.read_text(), re.M)]
        self.assertEqual(sorted(map(int, headings)), list(range(1, 16)))

    def test_run_reads_the_stage_files_in_order(self):
        text = (ROOT / "skills/run/SKILL.md").read_text()
        self.assertIn("\nname: run\n", text)
        named = [m.removeprefix("shared/").removesuffix(".md")
                 for m in PLUGIN_REF.findall(text) if m.startswith("shared/")]
        self.assertEqual([n for n in named if n in STAGE_FILES], STAGE_FILES)

    def test_plugin_root_paths_exist(self):
        for f in markdown_files():
            for ref in PLUGIN_REF.findall(f.read_text()):
                self.assertTrue((ROOT / ref).is_file(), f"{f.relative_to(ROOT)} names {ref}")

    def test_relative_links_exist(self):
        for f in markdown_files():
            for ref in MD_LINK.findall(f.read_text()):
                if "://" in ref:
                    continue
                self.assertTrue((f.parent / ref).is_file(), f"{f.relative_to(ROOT)} links {ref}")

    def test_each_stage_group_has_its_own_command(self):
        readme = (ROOT.parents[1] / "README.md").read_text()
        for name in STAGE_FILES[1:]:
            text = (ROOT / "skills" / name / "SKILL.md").read_text()
            self.assertIn(f"\nname: {name}\n", text)
            self.assertIn("\ndisable-model-invocation: true\n", text)
            refs = [r for r in PLUGIN_REF.findall(text) if r.startswith("shared/")]
            self.assertEqual(refs[0], "shared/rules.md", name)
            self.assertIn(f"shared/{name}.md", refs, name)
            self.assertIn(f"/issue-to-merge:{name}", readme, name)

    def test_the_log_lives_where_a_later_session_finds_it(self):
        rules = (SHARED / "rules.md").read_text()
        self.assertIn("~/.claude/issue-to-merge/", rules)
        for name in ("rules", "build"):
            self.assertNotIn("mktemp", (SHARED / f"{name}.md").read_text(), name)

    def test_every_named_command_exists(self):
        names = {p.parent.name for p in (ROOT / "skills").glob("*/SKILL.md")}
        for f in markdown_files():
            for name in re.findall(r"/issue-to-merge:([a-z-]+)", f.read_text()):
                self.assertIn(name, names, f"{f.relative_to(ROOT)} names /issue-to-merge:{name}")

    def test_later_commands_take_the_risk_from_stage_2(self):
        for name in STAGE_FILES[2:]:
            text = (ROOT / "skills" / name / "SKILL.md").read_text()
            self.assertIn("stage 2", text, name)

    def test_hidden_scenarios_live_apart_from_the_log(self):
        build = (SHARED / "build.md").read_text()
        self.assertIn("~/.claude/issue-to-merge-holdout/", build)
        self.assertNotIn("hidden/scenarios.md", build)

    def test_merge_needs_the_review_of_this_pr(self):
        self.assertIn("review-<PR>.md", (SHARED / "review.md").read_text())
        self.assertIn("review-<PR>.md", (ROOT / "skills/merge/SKILL.md").read_text())

    def test_stage_15_logs_that_it_ran(self):
        self.assertIn("stage 15 done", (SHARED / "learn.md").read_text())


if __name__ == "__main__":
    unittest.main()
