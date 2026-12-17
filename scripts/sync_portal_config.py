#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R076：把全站页面内联的 window.OSS_PORTAL_CONFIG 同步为 data/oss/portal.json 当前值。

只替换该 JSON 一行，不改页面正文、表单与运行时；legacy-portal 永不处理。
用法：python3 scripts/sync_portal_config.py --check | --apply
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORTAL_CONFIG = ROOT / "data" / "oss" / "portal.json"
PATTERN = re.compile(r"window\.OSS_PORTAL_CONFIG\s*=\s*(\{.*?\})\s*;", re.S)


def asset_hash(rel: str) -> str:
    return hashlib.sha256((ROOT / rel).read_bytes()).hexdigest()[:12]


def target_config() -> dict:
    data = json.loads(PORTAL_CONFIG.read_text(encoding="utf-8"))
    defaults = {
        "release_state": "hidden", "public_nav": False, "public_search": False,
        "indexing": False, "sitemap": False, "llms": False,
    }
    defaults.update(data)
    return defaults


def canonical_config() -> str:
    return json.dumps(target_config(), ensure_ascii=False, separators=(", ", ": "))


def sync_config_text(text: str, target_obj: dict, target_str: str) -> str:
    def repl(match):
        try:
            if json.loads(match.group(1)) == target_obj:
                return match.group(0)
        except json.JSONDecodeError:
            pass
        return "window.OSS_PORTAL_CONFIG=" + target_str + ";"
    return PATTERN.sub(repl, text)


def refresh_asset_versions(text: str) -> str:
    css = asset_hash("assets/oss.css")
    entry = asset_hash("assets/oss-portal-entry.js")
    text = re.sub(r"(assets/oss\.css)\?v=[0-9a-f]{12}", lambda m: f"{m.group(1)}?v={css}", text)
    text = re.sub(r"(assets/oss-portal-entry\.js)\?v=[0-9a-f]{12}", lambda m: f"{m.group(1)}?v={entry}", text)
    return text


def html_files() -> list[Path]:
    files = []
    for path in sorted(ROOT.rglob("*.html")):
        rel = path.relative_to(ROOT).as_posix()
        if rel.startswith(("legacy-portal/", ".git/", "assets/")) or "_template-fixture" in rel:
            continue
        files.append(path)
    return files


def main() -> int:
    parser = argparse.ArgumentParser(description="同步全站 OSS_PORTAL_CONFIG 与共享资源版本")
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    if sum(bool(x) for x in (args.check, args.apply)) != 1:
        parser.error("必须且只能选择 --check 或 --apply")
    target_obj = target_config()
    target = canonical_config()
    changed = []
    scanned = 0
    for path in html_files():
        text = path.read_text(encoding="utf-8")
        if "window.OSS_PORTAL_CONFIG" not in text and "assets/oss.css" not in text:
            continue
        scanned += 1
        new = refresh_asset_versions(text)
        if "window.OSS_PORTAL_CONFIG" in new:
            new = sync_config_text(new, target_obj, target)
        if new != text:
            changed.append(path.relative_to(ROOT).as_posix())
            if args.apply:
                path.write_text(new, encoding="utf-8")
    summary = {"mode": "apply" if args.apply else "check", "scanned": scanned, "changed": len(changed), "paths": changed[:20]}
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0 if (args.apply or not changed) else 1


if __name__ == "__main__":
    raise SystemExit(main())
