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


if __name__ == "__main__":
    unittest.main()
