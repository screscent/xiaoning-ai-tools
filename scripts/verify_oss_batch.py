#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""OSS 批量轮（batch-page）范围与正文漂移审计。

校验：
1) 新增库页集合 == 本轮 batch 声明 keys，且数量 == expected pages；
2) 此前已建详情页只允许 search-index-oss.js?v= 版本行变化，正文/related 零漂移；
3) data/oss/libs.json 仅本轮 keys 的 built 由 false 变 true，其他字段不变；
4) 其余改动仅限聚合页/索引/libs/豁免（R077）；无越界文件。
用法：python3 scripts/verify_oss_batch.py --round OSS-R078 --queue <queue.json> [--base-ref HEAD] [--json out.json]
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIB_RE = re.compile(r"^oss/l/[^/]+/(.+)\.html$")
VERSION_MARKERS = ("search-index-oss.js?v=",)


def git(*args: str) -> str:
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True)


def changed_status() -> dict[str, str]:
    out = git("status", "--porcelain=v1", "-uall")
    result = {}
    for line in out.splitlines():
        if not line.strip():
            continue
        status, path = line[:2], line[3:]
        if " -> " in path:
            path = path.split(" -> ", 1)[1]
        result[path.strip('"')] = status
    return result


def only_version_lines_changed(rel: str) -> tuple[bool, list[str]]:
    before = git("show", f"HEAD:{rel}")
    after = (ROOT / rel).read_text(encoding="utf-8")
    if before == after:
        return True, []
    a, b = before.splitlines(), after.splitlines()
    if len(a) != len(b):
        return False, [f"line-count {len(a)}->{len(b)}"]
    bad = []
    for i, (x, y) in enumerate(zip(a, b), 1):
        if x != y and not any(m in y for m in VERSION_MARKERS):
            bad.append(f"line {i}")
    return not bad, bad


def portal_count_only_changed(rel: str) -> tuple[bool, list[str]]:
    """门户页只允许「已完成说明书」计数随注册表 built 增长而变化。"""
    before = git("show", f"HEAD:{rel}")
    after = (ROOT / rel).read_text(encoding="utf-8")
    a, b = before.splitlines(), after.splitlines()
    if len(a) != len(b):
        return False, [f"line-count {len(a)}->{len(b)}"]
    markers = ("篇已完成说明书", "篇说明书已完成", "篇说明书")
    bad = []
    for i, (x, y) in enumerate(zip(a, b), 1):
        if x != y and not any(m in y for m in markers):
            bad.append(f"line {i}")
    return not bad, bad


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--round", required=True)
    parser.add_argument("--queue", required=True, type=Path)
    parser.add_argument("--json", type=Path)
    parser.add_argument("--allow-infra", action="store_true", help="R077 batch-infra：允许新增审计脚本与豁免文件")
    args = parser.parse_args()

    queue = json.loads(args.queue.read_text(encoding="utf-8"))
    batch = next((b for b in queue["batches"] if b["round"] == args.round), None)
    checks = []
    errors = []

    def ck(name, cond, detail=None):
        checks.append({"name": name, "pass": bool(cond), "detail": detail})
        if not cond:
            errors.append(f"{name}: {detail}")

    if args.round == "OSS-R077":
        check = subprocess.run(
            [sys.executable, str(ROOT / "scripts" / "build_oss_pages.py"), "--check"],
            cwd=ROOT, text=True, capture_output=True, check=False,
        )
        try:
            reg = json.loads(check.stdout)
        except json.JSONDecodeError:
            reg = {"ok": False, "errors": [check.stdout, check.stderr]}
        ck("registry_check", reg.get("ok"), {"counts": reg.get("counts"), "errors": reg.get("errors", [])[:5]})
        status = changed_status()
        allowed_infra = {"data/oss/exemptions.json", "scripts/verify_oss_batch.py"}
        bad = [p for p in status if p not in allowed_infra]
        ck("infra_scope_clean", not bad, bad[:10])
        ex = json.loads((ROOT / "data/oss/exemptions.json").read_text(encoding="utf-8"))
        ex_ids = {item.get("id") for item in ex.get("items", []) if item.get("active", True)}
        ck("exemptions_registered", {"alfg-mp4", "ajstarks-svgo"} <= ex_ids, sorted(ex_ids))
        for item in ex.get("items", []):
            ck(f"exemption_trace:{item.get('id')}", bool(item.get("reason") and item.get("editor") and item.get("date")), None)
        ck("built_remains_66", reg.get("counts", {}).get("built") == 66, reg.get("counts"))
        report = {
            "round": args.round, "type": "batch-infra", "pass": not errors,
            "checks": checks, "errors": errors, "changed_files": len(status),
        }
        if args.json:
            args.json.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return 0 if not errors else 1

    if batch is None:
        print(json.dumps({"ok": False, "error": f"round not in queue: {args.round}"}, ensure_ascii=False))
        return 1
    keys = batch["keys"]
    expected = batch["pages"]
    recomputed = hashlib.sha256(("\n".join(keys) + "\n").encode()).hexdigest()
    ck("queue_hash_matches", recomputed == batch["key_list_hash"], {"expected": batch["key_list_hash"], "actual": recomputed})
    ck("queue_count", len(keys) == expected, {"keys": len(keys), "expected": expected})
    ck("excluded_not_in_batch", not (set(keys) & set(queue.get("exemptions", []))), None)

    libs_now = json.loads((ROOT / "data/oss/libs.json").read_text(encoding="utf-8"))
    libs_head = json.loads(git("show", "HEAD:data/oss/libs.json"))
    by_now = {x["id"]: x for x in libs_now}
    by_head = {x["id"]: x for x in libs_head}
    ck("registry_ids_unchanged", set(by_now) == set(by_head), None)

    changed_ids = []
    bad_fields = []
    for lid in by_now:
        a, b = by_head.get(lid), by_now[lid]
        if a == b:
            continue
        changed_ids.append(lid)
        diff_keys = {k for k in set(a) | set(b) if a.get(k) != b.get(k)}
        if diff_keys != {"built"} or a.get("built") is not False or b.get("built") is not True:
            bad_fields.append({"id": lid, "fields": sorted(diff_keys), "from": a.get("built"), "to": b.get("built")})
    ck("libs_only_batch_built_flags", set(changed_ids) == set(keys) and not bad_fields, {"changed": len(changed_ids), "bad": bad_fields[:5]})
    ck("batch_pages_marked_built", all(by_now[k].get("built") is True for k in keys if k in by_now), None)

    status = changed_status()
    status_norm = {p.lstrip("./"): s for p, s in status.items()}
    new_lib = []
    modified_lib = []
    aggregate_allowed = ("oss/c/", "oss/index.html", "assets/search-index-oss.js", "data/oss/libs.json", "search.html")
    out_of_scope = []
    for path in status_norm:
        m = LIB_RE.match(path)
        if m:
            in_head = False
            r = subprocess.run(["git", "cat-file", "-e", f"HEAD:{path}"], cwd=ROOT, capture_output=True)
            in_head = r.returncode == 0
            (modified_lib if in_head else new_lib).append(path)
            continue
        if path.startswith("oss/c/") or path in ("oss/index.html", "assets/search-index-oss.js", "data/oss/libs.json"):
            continue
        if path == "search.html":
            ok, bad = only_version_lines_changed(path)
            ck("search_html_version_only", ok, bad[:5])
            continue
        if path == "index.html":
            ok, bad = portal_count_only_changed(path)
            ck("index_html_built_count_only", ok, bad[:5])
            continue
        out_of_scope.append(path)
    ck("no_out_of_scope_files", not out_of_scope, out_of_scope[:10])

    key_paths = {f"oss/l/{by_now[k]['l1']}/{k}.html" for k in keys if k in by_now}
    using = set(new_lib)
    # Directories whose L2 <5 merge into L1 still use library_rel() = oss/l/<l1>/<key>.html
    ck("new_library_pages_exact", using == key_paths and len(using) == expected, {"new": len(using), "expected": expected, "missing": sorted(key_paths - using)[:5], "extra": sorted(using - key_paths)[:5]})

    drift_bad = []
    for rel in modified_lib:
        ok, bad = only_version_lines_changed(rel)
        if not ok:
            drift_bad.append({"path": rel, "bad": bad[:3]})
    ck("old_pages_version_line_only", not drift_bad, {"checked": len(modified_lib), "bad": drift_bad[:5]})

    built_now = sum(1 for x in libs_now if x.get("built"))
    built_head = sum(1 for x in libs_head if x.get("built"))
    ck("built_increment_matches", built_now == built_head + expected, {"before": built_head, "after": built_now, "expected_delta": expected})

    report = {
        "round": args.round, "type": "batch-page", "pass": not errors, "batch": batch.get("desc"),
        "expected_pages": expected, "new_pages": len(new_lib), "old_pages_version_refreshed": len(modified_lib),
        "built_before": built_head, "built_after": built_now,
        "changed_files": len(status), "checks": checks, "errors": errors,
    }
    if args.json:
        args.json.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({k: v for k, v in report.items() if k != "checks"}, ensure_ascii=False, indent=2))
    return 0 if not errors else 1


if __name__ == "__main__":
    raise SystemExit(main())
