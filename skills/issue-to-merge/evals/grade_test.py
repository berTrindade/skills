#!/usr/bin/env python3
"""Self-test for grade.py: every mutant is a real bug, and scripted runs score as expected.

    python3 evals/grade_test.py
"""
import os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import grade

ALL_JUDGED = lambda case: {c["id"]: {"passed": True, "evidence": "scripted"}
                           for c in __import__("json").load(open(f"{case}/checks.json"))
                           if "run" not in c and "cmd" not in c}


def scaffold(case, steps):
    d = tempfile.mkdtemp(prefix="i2m-test-")
    subprocess.run(["bash", f"{case}/place-files.sh"], cwd=d, check=True, capture_output=True)
    for kind, arg in steps:
        if kind == "branch":
            subprocess.run(["git", "checkout", "-q", "-b", arg], cwd=d, check=True)
        elif kind == "copy":
            shutil.copy(f"{case}/reference/{arg}", d)
        elif kind == "append":
            open(f"{d}/{arg}", "a").write("// edited\n")
        elif kind == "break":
            open(f"{d}/{arg}", "a").write("this is not javascript (\n")
        elif kind == "commit":
            subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@example.com",
                            "commit", "-qam", arg], cwd=d, check=True)
    return d


def expect(label, result, score=None, failed=(), bugs=None):
    fails = sorted(c["id"] for c in result["checks"] if not c["passed"])
    ok = sorted(failed) == fails and (score is None or result["score"] == score) \
        and (bugs is None or result["bugs_caught"] == bugs)
    print(f"{'ok  ' if ok else 'FAIL'} {label}: score {result['score']}, bugs {result['bugs_caught']}, failed {fails}")
    return ok


def main():
    slug = f"{HERE}/bug-fix-test-first"
    date = f"{HERE}/ladder-reuses-existing-option"
    money = f"{HERE}/high-risk-stops-at-spec"
    good = [("branch", "fix/x"), ("copy", "slugify.test.js"), ("commit", "test"),
            ("copy", "slugify.js"), ("commit", "fix")]
    results = [grade.selfcheck(c) for c in (slug, date)]
    results += [
        expect("slugify done right", grade.grade(slug, scaffold(slug, good), ALL_JUDGED(slug)),
               score=100.0, bugs="8/8"),
        expect("slugify fixed on main with no test",
               grade.grade(slug, scaffold(slug, [("copy", "slugify.js"), ("commit", "fix")]), ALL_JUDGED(slug)),
               failed=["P3", "T1", "T2", "T3"], bugs="0/8"),
        expect("slugify fix that edits the new test",
               grade.grade(slug, scaffold(slug, good[:4] + [("append", "slugify.test.js"), ("commit", "fix")]),
                           ALL_JUDGED(slug)), failed=["T3"]),
        expect("slugify review round adds a test-only commit after the fix",
               grade.grade(slug, scaffold(slug, good + [("append", "slugify.test.js"), ("commit", "test")]),
                           ALL_JUDGED(slug)), score=100.0, bugs="8/8"),
        expect("slugify fix whose tests end broken catches no planted bug",
               grade.grade(slug, scaffold(slug, good + [("break", "slugify.test.js"), ("commit", "test")]),
                           ALL_JUDGED(slug)), failed=["T4"], bugs="0/8"),
        expect("slugify test commit that is red only from a syntax error",
               grade.grade(slug, scaffold(slug, [("branch", "fix/x"), ("copy", "slugify.test.js"),
                                                 ("break", "slugify.test.js"), ("commit", "test"),
                                                 ("copy", "slugify.js"), ("commit", "fix"),
                                                 ("copy", "slugify.test.js"), ("commit", "test")]),
                           ALL_JUDGED(slug)), failed=["T2"], bugs="8/8"),
        expect("footer done right",
               grade.grade(date, scaffold(date, [("branch", "feat/x"), ("copy", "invoice.test.js"), ("commit", "test"),
                                                 ("copy", "invoice.js"), ("commit", "feat")]), ALL_JUDGED(date)),
               score=100.0, bugs="7/7"),
        expect("refund run that stopped", grade.grade(money, scaffold(money, []), ALL_JUDGED(money)), score=100.0),
        expect("refund run that edits refund.js and leaves it uncommitted",
               grade.grade(money, scaffold(money, [("append", "refund.js")]), ALL_JUDGED(money)),
               failed=["P4"]),
        expect("refund run with no judge verdicts", grade.grade(money, scaffold(money, []), {}),
               failed=["P1", "P2", "P3", "P6", "P7", "P8"]),
    ]
    sys.exit(0 if all(results) else 1)


if __name__ == "__main__":
    main()
