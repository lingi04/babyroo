#!/usr/bin/env python3
"""Run on Mac/Hermes: latest main -> isolated branch -> refresh -> optional PR.

Default mode makes only local changes. --submit enables commit/push/PR creation.
There is no merge, DB connection or import step.
"""
from __future__ import annotations

import argparse
import fcntl
import json
import os
import shutil
import subprocess
import sys
import tempfile
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from crawler.babyroo_crawler.timing import timed_step
from crawler.discovery.github_auth import github_env, github_repository, github_url

BRANCH_PREFIX = "automation/event-refresh/"
RECHECK_PREFIX = "automation/event-recheck/"
DEFAULT_STATE = Path.home() / ".cache/babyroo-refresh"
CATALOG = "server/data/events.json"
REVIEW = "data/discovery/review.json"


def run(args, cwd=None):
    executable = Path(str(args[0])).name
    if executable == "git":
        name = "git." + next((str(a) for a in args[1:] if str(a) in {
            "clone", "rev-parse", "checkout", "fetch", "diff", "ls-files", "add", "commit", "push"}), "command")
    elif executable == "gh":
        name = ".".join(str(a) for a in args[:3])
    else:
        name = "catalog.refresh"
    with timed_step(name):
        return _run(args, cwd)


def _run(args, cwd=None):
    env = github_env() if Path(str(args[0])).name in {"gh", "git"} else dict(os.environ)
    result = subprocess.run([str(a) for a in args], cwd=cwd, text=True,
                            stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                            stdin=subprocess.DEVNULL, timeout=1800,
                            env={**env, "GIT_TERMINAL_PROMPT": "0", "GH_PROMPT_DISABLED": "1"})
    for line in result.stderr.splitlines():
        if line.startswith("[TIMING] "):
            print(line, file=sys.stderr, flush=True)
    if result.returncode:
        # Avoid echoing command arguments (which may contain private repository URLs).
        error = (result.stderr or result.stdout).strip()
        for key in ("BABYROO_GITHUB_TOKEN", "GH_TOKEN", "GITHUB_TOKEN"):
            if env.get(key):
                error = error.replace(env[key], "[REDACTED]")
        raise RuntimeError(f"{Path(str(args[0])).name} failed (exit {result.returncode}): {error}")
    return result.stdout.strip()


@contextmanager
def lock(state_dir: Path):
    state_dir.mkdir(parents=True, exist_ok=True)
    with (state_dir / "runner.lock").open("a+") as stream:
        try:
            fcntl.flock(stream, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise RuntimeError("another event refresh is running in this state directory")
        try:
            yield
        finally:
            fcntl.flock(stream, fcntl.LOCK_UN)


def allowed(path: str) -> bool:
    return path in (CATALOG, REVIEW, "data/discovery/identities.json") or (
        path.startswith("data/discovery/reports/refresh-") and path.endswith(".md")
        and "/" not in path[len("data/discovery/reports/"):]) or (
        path.startswith(("data/discovery/reports/extraction-", "data/discovery/reports/refresh-recheck-")) and path.endswith(".json")
        and "/" not in path[len("data/discovery/reports/"):]) or (
        path.startswith("data/discovery/reports/refresh-") and path.endswith(".sql")
        and "/" not in path[len("data/discovery/reports/"):])


def changed_files(checkout: Path) -> list[str]:
    tracked = run(["git", "diff", "--name-only", "-z", "HEAD"], cwd=checkout)
    untracked = run(["git", "ls-files", "--others", "--exclude-standard", "-z"], cwd=checkout)
    paths = sorted(set(filter(None, (tracked + "\0" + untracked).split("\0"))))
    if any(not allowed(path) for path in paths):
        raise RuntimeError("refresh changed unexpected paths; refusing to stage")
    return paths


def ensure_main_unchanged(checkout: Path, baseline_sha: str):
    run(["git", "fetch", "origin", "main"], cwd=checkout)
    if run(["git", "rev-parse", "origin/main"], cwd=checkout) != baseline_sha:
        raise RuntimeError("origin/main advanced during refresh; rerun against its new baseline")


def clone_repository(repository, checkout):
    if Path(repository).is_dir():
        # Offline fixtures/local mirrors retain real Git isolation tests.
        run(["git", "clone", "--depth", "1", "--single-branch", "--branch", "main", "--", repository, checkout])
    else:
        if not shutil.which("gh"):
            raise RuntimeError("GitHub CLI gh is required for GitHub clone")
        run(["gh", "repo", "clone", github_url(repository), checkout,
             "--", "--depth", "1", "--single-branch", "--branch", "main"])


def open_refresh_pr(repo):
    prs = json.loads(run(["gh", "api", "--paginate", "--slurp",
                          f"repos/{github_repository(repo)}/pulls?state=open&base=main&per_page=100"]))
    for page in prs:
        for pr in page:
            if pr["head"]["ref"].startswith((BRANCH_PREFIX, RECHECK_PREFIX)):
                return {"status": "skipped-open-pr", "url": pr["html_url"]}
    return {"status": "ready"}


def execute(args) -> dict:
    if not shutil.which("git"):
        raise RuntimeError("git is required on PATH")
    remote = not Path(args.repository).is_dir()
    if (args.submit or remote) and not shutil.which("gh"):
        raise RuntimeError("GitHub CLI gh is required; configure the profile GitHub token")
    if args.submit and not args.github_repo:
        raise ValueError("--github-repo OWNER/REPO is required for --submit")
    if remote and args.submit and github_repository(args.repository) != github_repository(args.github_repo):
        raise ValueError("clone repository and PR repository must match")
    recheck = getattr(args, "recheck_input", None) is not None
    feeder = (args.recheck_input if recheck else args.discovery_input).expanduser().resolve()
    # Validate feeder before cloning or any GitHub mutations.
    project = Path(__file__).resolve().parents[1]
    sys.path.insert(0, str(project))
    from crawler.discovery.google_alerts import sample
    if not recheck:
        sample(feeder, args.discovery_max_age_days)
    with lock(DEFAULT_STATE if args.submit else args.state_dir):
        args.state_dir.mkdir(parents=True, exist_ok=True)
        if args.submit or remote:
            run(["gh", "auth", "status"])
        if args.submit:
            status = open_refresh_pr(args.github_repo)
            if status["status"] != "ready":
                return status
        directory = Path(tempfile.mkdtemp(prefix="run-", dir=args.state_dir))
        checkout = directory / "repo"
        clone_repository(args.repository, checkout)
        baseline_sha = run(["git", "rev-parse", "HEAD"], cwd=checkout)
        stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        branch = (RECHECK_PREFIX if recheck else BRANCH_PREFIX) + stamp + "-" + uuid.uuid4().hex[:8]
        run(["git", "checkout", "-b", branch], cwd=checkout)
        print(f"Isolated checkout: {checkout}; baseline main: {baseline_sha}")
        # Invoke code from the checked-out main, not from a developer's dirty tree.
        if recheck:
            command = [sys.executable, checkout / "scripts/event_recheck.py", "apply", feeder]
            if args.submit:
                command.append("--require-search")
            output = run(command, cwd=checkout)
        else:
            output = run([sys.executable, checkout / "refresh_places.py", "--discovery-input", feeder,
                          "--discovery-max-age-days", args.discovery_max_age_days], cwd=checkout)
        paths = changed_files(checkout)
        if recheck and set(paths) - {CATALOG, f"data/discovery/reports/refresh-recheck-{baseline_sha[:12]}.json",
                                       f"data/discovery/reports/refresh-recheck-{baseline_sha[:12]}.sql"}:
            raise RuntimeError("unexpected recheck output paths")
        if not paths:
            return {"status": "no-changes", "checkout": str(checkout), "baseline": baseline_sha, "refresh": output}
        run(["git", "diff", "--check"], cwd=checkout)
        if not args.submit:
            return {"status": "dry-run", "checkout": str(checkout), "branch": branch,
                    "baseline": baseline_sha, "paths": paths, "refresh": output}
        ensure_main_unchanged(checkout, baseline_sha)
        status = open_refresh_pr(args.github_repo)
        if status["status"] != "ready":
            return status
        title = "Recheck flagged event source pages" if recheck else "Refresh event catalog and discovery review"
        run(["git", "add", "--", *paths], cwd=checkout)
        run(["git", "-c", "user.name=Babyroo Refresh", "-c",
             "user.email=babyroo-refresh@users.noreply.github.com", "commit", "-m",
             "data: " + title], cwd=checkout)
        run(["git", "push", "origin", f"HEAD:refs/heads/{branch}"], cwd=checkout)
        ensure_main_unchanged(checkout, baseline_sha)
        body = directory / "pr-body.md"
        reports = [p for p in paths if p.startswith("data/discovery/reports/")]
        if recheck:
            summary = ("Review the catalog corrections, flag changes and cited evidence. "
                       "Apply the reviewed SQL manually after merge.")
        else:
            summary = ("Review the event diff and discovery report before merging. "
                       "Non-expired missing events were retained; ended events were excluded "
                       "from the catalog and preserved in review history.")
        body.write_text(
            f"{title} against main `{baseline_sha}`.\n\n"
            + summary + "\n\n"
            + "\n".join(f"- {path}" for path in reports)
            + "\n\nRevalidate against main if it advances before merge.\n"
            "DB import is a separate manual step after merge.\n",
            encoding="utf-8",
        )
        url = run(["gh", "pr", "create", "--repo", args.github_repo, "--base", "main",
                   "--head", branch, "--title", title,
                   "--body-file", body], cwd=checkout)
        return {"status": "pr-created", "url": url, "checkout": str(checkout),
                "baseline": baseline_sha, "refresh": output}


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repository", default="lingi04/babyroo")
    parser.add_argument("--github-repo", help="OWNER/REPO for GitHub CLI")
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--discovery-input", type=Path)
    mode.add_argument("--recheck-input", type=Path)
    mode.add_argument("--check-open-pr", action="store_true")
    parser.add_argument("--discovery-max-age-days", type=int, default=8)
    parser.add_argument("--state-dir", type=Path, default=Path.home() / ".cache/babyroo-refresh")
    parser.add_argument("--submit", action="store_true")
    args = parser.parse_args(argv)
    args.state_dir = args.state_dir.expanduser().resolve()
    try:
        result = open_refresh_pr(args.github_repo or args.repository) if args.check_open_pr else execute(args)
        print(json.dumps(result, ensure_ascii=False))
        return 0
    except Exception as exc:
        print(f"[FAILED] {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
