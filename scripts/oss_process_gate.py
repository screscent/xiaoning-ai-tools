#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R001 轻量流程门禁：注册表 + OSS 改动范围。

不替代后续 SOP 的完整验收；默认调用 build_oss_pages.py --check。
用法：python3 scripts/oss_process_gate.py [--paths file ...] [--base-ref HEAD]
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ALLOWED_PREFIXES = (
    "scripts/build_oss_pages.py",
    "scripts/oss_process_gate.py",
    "assets/oss.css",
    "assets/oss-search.js",
    "assets/oss-portal-entry.js",
    "assets/search-core.js",
    "assets/search-index-oss.js",
    "data/oss/",
    "oss/",
    "search.html",
)
FORBIDDEN_EXACT = {"index.html", "build_pages.py", "DESIGN.md", "SITE.md"}


def allowed(path: str) -> bool:
    path = path.strip().replace("\\", "/")
    if not path or path == "oss/_template-fixture.html":
        # fixture 可在本地验收，但不得提交；由 --include-fixture 明确放行检查。
        return path != "oss/_template-fixture.html"
    if path in FORBIDDEN_EXACT or path.startswith("tools/") or path.startswith("assets/toolsets/"):
        return False
    return any(path == prefix or path.startswith(prefix) for prefix in ALLOWED_PREFIXES)


def git_paths(base_ref: str) -> list[str]:
    commands = [
        ["git", "diff", "--name-only", "--diff-filter=ACMR", base_ref, "--"],
        ["git", "diff", "--cached", "--name-only", "--diff-filter=ACMR"],
        ["git", "ls-files", "--others", "--exclude-standard"],
    ]
    paths = set()
    for command in commands:
        result = subprocess.run(command, cwd=ROOT, text=True, capture_output=True, check=False)
        if result.returncode != 0:
            raise RuntimeError(result.stderr.strip() or f"命令失败: {' '.join(command)}")
        paths.update(x for x in result.stdout.splitlines() if x)
    return sorted(paths)


def portal_infra_allowed(path: str, round_id: str) -> bool:
    """仅为已登记的门户 infra 轮显式放行共享壳；不开放给普通 page 轮。"""
    if round_id == "OSS-R072":
        exact = {"index.html", "scripts/build_pages.py", "DESIGN.md", "SITE.md"}
        return path in exact
    if round_id == "OSS-R075":
        exact = {
            "scripts/build_pages.py", "SITE.md", "404.html", "pricing.html",
            "legacy-search.html", "ai/index.html", "v3/index.html",
            "index.html", "search.html", "scripts/integrate_site_nav.py",
        }
        prefixes = ("c/", "tools/", "blog/", "categories/", "sets/", "legacy/", "reports/")
        return path in exact or path.startswith(prefixes) or (path.startswith("tools-") and path.endswith(".html"))
    return False


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--paths", nargs="*", default=[])
    parser.add_argument("--base-ref", default="HEAD")
    parser.add_argument("--include-fixture", action="store_true")
    parser.add_argument("--skip-registry", action="store_true")
    parser.add_argument("--round", default="", help="显式轮次；OSS-R072 可放行已登记共享门户文件")
    args = parser.parse_args()
    errors = []
    if not args.skip_registry:
        result = subprocess.run(
            [sys.executable, str(ROOT / "scripts" / "build_oss_pages.py"), "--check"],
            cwd=ROOT, text=True, capture_output=True, check=False,
        )
        try:
            check = json.loads(result.stdout)
        except json.JSONDecodeError:
            check = {"ok": False, "errors": [result.stdout, result.stderr]}
        if result.returncode != 0 or not check.get("ok"):
            errors.extend(check.get("errors", ["注册表检查失败"]))
    else:
        check = {"skipped": True}
    paths = args.paths if args.paths else git_paths(args.base_ref)
    bad = [p for p in paths if not allowed(p) and not portal_infra_allowed(p, args.round) and not (args.include_fixture and p == "oss/_template-fixture.html")]
    fixture_tracked = subprocess.run(
        ["git", "ls-files", "--error-unmatch", "oss/_template-fixture.html"],
        cwd=ROOT, text=True, capture_output=True, check=False,
    ).returncode == 0
    if fixture_tracked:
        errors.append("临时 fixture 不得被 git 跟踪")
    errors.extend(f"超出 OSS R001 白名单: {p}" for p in bad)
    report = {
        "ok": not errors,
        "registry": check.get("counts", check),
        "checked_paths": paths,
        "out_of_scope": bad,
        "errors": errors,
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0 if not errors else 1


if __name__ == "__main__":
    raise SystemExit(main())
