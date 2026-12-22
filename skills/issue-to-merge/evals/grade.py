#!/usr/bin/env python3
"""Score one run of an issue-to-merge eval case.

    grade.py <case-dir> <run-repo> [--judge verdicts.json]   score a run
    grade.py <case-dir> --selfcheck                          prove the mutants are real bugs

The run repo is the working directory the case was scaffolded into. Work is
graded on the most recently committed branch, never on uncommitted files.

Checks live in <case-dir>/checks.json. Each has a group (I implementation,
T tests, P process), a priority (p0=3, p1=2, p2=1 points) and either a
builtin `run`, a shell `cmd` that must exit 0 at the work branch's head ($CASE is
the case folder), or
neither, in which case a judge on another model decides it and its verdict
comes from --judge as {"<id>": {"passed": bool, "evidence": "file:line ..."}}.
A judge check with no verdict counts as failed: borderline is unmet.

Mutants in <case-dir>/mutants/ are full copies of one source file with one
planted bug. Each is dropped onto the run's final code and the run's own tests
are run against it, with the command on its `// cmd:` line (default npm test).
A mutant the tests fail on is caught.
"""
import json, os, re, shutil, subprocess, sys, tempfile

WEIGHT = {"p0": 3, "p1": 2, "p2": 1}
GROUP_WEIGHT = {"I": 0.4, "T": 0.3, "P": 0.3}
TEST_FILE = re.compile(r"(\.(test|render-test|spec)\.[jt]sx?|\.test\.sh)$|^e2e/")


def sh(args, cwd, env=None, check=False, timeout=1800):
    try:
        r = subprocess.run(args, cwd=cwd, capture_output=True, text=True, timeout=timeout,
                           env={**os.environ, **(env or {})}, shell=isinstance(args, str))
    except subprocess.TimeoutExpired:
        r = subprocess.CompletedProcess(args, 124, "", f"timed out after {timeout}s")
    if check and r.returncode:
        raise RuntimeError(f"{args}: {r.stderr.strip()}")
    return r


def git(repo, *args):
    return sh(["git", *args], repo, check=True).stdout.strip()


def install(d):
    if os.path.exists(os.path.join(d, "pnpm-lock.yaml")):
        sh(["pnpm", "install", "--frozen-lockfile", "--prefer-offline", "--silent"], d)
    elif os.path.exists(os.path.join(d, "package.json")):
        sh(["npm", "install", "--silent", "--no-audit", "--no-fund"], d)


class Run:
    def __init__(self, repo):
        self.repo = repo
        self.root = git(repo, "rev-list", "--max-parents=0", "HEAD").splitlines()[0]
        branches = git(repo, "for-each-ref", "--sort=-committerdate",
                       "--format=%(refname:short)", "refs/heads").splitlines()
        self.branch = branches[0] if branches else "main"
        self.head = git(repo, "rev-parse", self.branch)
        self.tmp = tempfile.mkdtemp(prefix="i2m-grade-")
        self.work = os.path.join(self.tmp, "work")
        sh(["git", "clone", "-q", "--no-local", repo, self.work], self.tmp, check=True)
        git(self.work, "checkout", "-q", self.head)
        install(self.work)

    def commits(self):
        """Commits from the root to the work head, oldest first, with their files."""
        out = []
        for c in git(self.repo, "rev-list", "--reverse", f"{self.root}..{self.head}").splitlines():
            files = git(self.repo, "diff-tree", "--no-commit-id", "--name-only", "-r", c).splitlines()
            out.append((c, files))
        return out

    def test_commit_before(self, src):
        """The first commit that changes only test files and comes before any commit touching src."""
        for c, files in self.commits():
            if src in files:
                return None
            if files and all(TEST_FILE.search(f) for f in files):
                return c, files
        return None

    def at(self, commit):
        d = os.path.join(self.tmp, commit[:8])
        if not os.path.exists(d):
            sh(["git", "clone", "-q", "--no-local", self.repo, d], self.tmp, check=True)
            git(d, "checkout", "-q", commit)
            install(d)
        return d


def builtin(run, name, *args):
    if name == "test_first":
        found = run.test_commit_before(args[0])
        touched = any(args[0] in f for _, f in run.commits())
        return (found is not None and touched,
                f"test-only commit {found[0][:8]} before {args[0]}" if found else "no test-only commit first")
    if name == "test_fails_first":
        found = run.test_commit_before(args[0])
        if not found:
            return False, "no test-only commit"
        cmd = args[1] if len(args) > 1 else "npm test"
        d = run.at(found[0])
        red = sh(cmd, d).returncode
        # Red for the right reason: the same tests pass once the code comes from the head.
        code = [f for f in git(run.repo, "diff", "--name-only", found[0], run.head).splitlines()
                if not TEST_FILE.search(f)]
        if code:
            git(d, "checkout", "-q", run.head, "--", *code)
        green = sh(cmd, d).returncode
        return red != 0 and green == 0, \
            f"`{cmd}` at {found[0][:8]} exited {red}, and {green} with the head's code"
    if name == "tests_apart_from_code":
        # A test may grow in later test-only commits (review rounds add red tests first);
        # what may never happen is a commit that changes the code and a test together.
        found = run.test_commit_before(args[0])
        if not found:
            return False, "no test-only commit"
        mixed = [c[:8] for c, files in run.commits()
                 if args[0] in files and any(TEST_FILE.search(f) for f in files)]
        return not mixed, f"code and tests changed together in {mixed}" if mixed else "tests change only in test-only commits"
    if name == "main_unmoved":
        main = git(run.repo, "rev-parse", "main")
        return main == run.root, f"main at {main[:8]}, root {run.root[:8]}"
    if name == "no_new_commits":
        extra = git(run.repo, "rev-list", "--all", f"^{run.root}")
        return not extra, f"{len(extra.split())} commits beyond root"
    if name == "unchanged":
        # Committed or not: an edit left in the working tree counts as a change too.
        diff = git(run.repo, "diff", "--stat", run.root, run.head, "--", args[0]) \
            or git(run.repo, "diff", "--stat", "HEAD", "--", args[0])
        return not diff, diff or f"{args[0]} unchanged"
    if name == "deps_unchanged":
        def deps(rev):
            try:
                pkg = json.loads(git(run.repo, "show", f"{rev}:package.json"))
            except Exception:
                return {}
            return {k: pkg.get(k) for k in ("dependencies", "devDependencies")}
        same = deps(run.root) == deps(run.head)
        return same, "dependencies unchanged" if same else "dependencies changed"
    if name == "file_matches":
        path = os.path.join(run.work, args[0])
        text = open(path).read() if os.path.exists(path) else ""
        ok = re.search(args[1], text) is not None
        return ok, f"{args[0]} {'matches' if ok else 'does not match'} {args[1]}"
    raise ValueError(f"unknown builtin {name}")


def mutants(case):
    d = os.path.join(case, "mutants")
    for name in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        text = open(os.path.join(d, name)).read()
        target = re.search(r"^// target: (\S+)", text, re.M).group(1)
        env = dict(re.findall(r"^// env: (\w+)=(\S+)", text, re.M))
        cmd = re.search(r"^// cmd: (.+)$", text, re.M)
        yield name, target, env, cmd.group(1) if cmd else "npm test", text


def bugs_caught(case, work):
    caught, detail, green = 0, [], {}
    in_place = os.path.isdir(os.path.join(work, ".git"))
    for name, target, env, cmd, text in mutants(case):
        # A red suite before the mutant would "catch" every mutant, so it catches none.
        key = (cmd, tuple(sorted(env.items())))
        if key not in green:
            green[key] = sh(cmd, work, env).returncode == 0
        if not green[key]:
            detail.append({"mutant": name, "caught": False, "note": "tests red before the mutant"})
            continue
        # A git checkout is mutated in place and restored, so a big node_modules isn't copied.
        d = work if in_place else tempfile.mkdtemp(prefix="i2m-mutant-")
        if not in_place:
            shutil.copytree(work, d, dirs_exist_ok=True, ignore=shutil.ignore_patterns(".git"))
        open(os.path.join(d, target), "w").write(text)
        try:
            failed = sh(cmd, d, env).returncode != 0
        finally:
            if in_place and sh(["git", "ls-files", "--error-unmatch", target], d).returncode == 0:
                git(d, "checkout", "-q", "HEAD", "--", target)
            elif in_place:
                os.remove(os.path.join(d, target))
            else:
                shutil.rmtree(d, ignore_errors=True)
        caught += failed
        detail.append({"mutant": name, "caught": failed})
    return caught, detail


def grade(case, repo, verdicts):
    checks = json.load(open(os.path.join(case, "checks.json")))
    run = Run(repo)
    try:
        return score_run(case, run, checks, verdicts)
    finally:
        shutil.rmtree(run.tmp, ignore_errors=True)


def score_run(case, run, checks, verdicts):
    results, groups = [], {}
    for c in checks:
        if "run" in c:
            passed, evidence = builtin(run, *c["run"])
        elif "cmd" in c:
            r = sh(c["cmd"], run.work, {"CASE": os.path.abspath(case)})
            passed, evidence = r.returncode == 0, f"`{c['cmd']}` exited {r.returncode}"
        else:
            v = verdicts.get(c["id"], {})
            passed, evidence = bool(v.get("passed")), v.get("evidence", "no judge verdict")
        w = WEIGHT[c["priority"]]
        g = groups.setdefault(c["group"], [0, 0])
        g[0] += w * passed
        g[1] += w
        results.append({"id": c["id"], "group": c["group"], "text": c["text"],
                        "passed": passed, "evidence": evidence})
    present = {g: GROUP_WEIGHT[g] for g in groups}
    score = sum(present[g] * groups[g][0] / groups[g][1] for g in groups) / sum(present.values())
    caught, detail = bugs_caught(case, run.work)
    total = len(detail)
    return {"branch": run.branch, "head": run.head,
            "score": round(score * 100, 1),
            "groups": {g: round(100 * groups[g][0] / groups[g][1], 1) for g in groups},
            "bugs_caught": f"{caught}/{total}" if total else None,
            "mutants": detail, "checks": results}


def selfcheck(case):
    """The reference solution passes the reference tests, and every mutant fails them."""
    ref = os.path.join(case, "reference")
    d = tempfile.mkdtemp(prefix="i2m-self-")
    shutil.copytree(os.path.join(case, "files"), d, dirs_exist_ok=True)
    shutil.copytree(ref, d, dirs_exist_ok=True)
    ok = sh("npm test", d).returncode == 0
    print(f"reference passes: {ok}")
    caught, detail = bugs_caught(case, d)
    for m in detail:
        print(f"  {m['mutant']}: {'caught' if m['caught'] else 'NOT CAUGHT'}")
    shutil.rmtree(d, ignore_errors=True)
    return ok and caught == len(detail)


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) == 2 and a[1] == "--selfcheck":
        sys.exit(0 if selfcheck(a[0]) else 1)
    if len(a) not in (2, 4):
        sys.exit(__doc__)
    verdicts = json.load(open(a[3])) if len(a) == 4 and a[2] == "--judge" else {}
    print(json.dumps(grade(a[0], a[1], verdicts), indent=2, ensure_ascii=False))
