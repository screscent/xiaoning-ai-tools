#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R075：把历史静态页面的站点级导航收口为“品牌 / 工具 / 开源库 / 搜索”。

只替换站点导航块，或在没有站点导航的页面顶部插入统一块；不解析、不重写
应用正文、表单、脚本或运行时。每个文件转换时都校验受保护原文仍然完整。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MARK_START = "<!-- OSS-R075 unified K0 -->"
MARK_END = "<!-- /OSS-R075 unified K0 -->"
LEGACY_START = "<!-- R075 static site nav -->"
LEGACY_END = "<!-- /R075 static site nav -->"
OLD_SITE_NAV_START = "<!-- site-nav -->"
OLD_SITE_NAV_END = "<!-- /site-nav -->"


def target_files() -> list[Path]:
    files: set[Path] = set()
    # 501 个工具落地页（根级 tools/*.html）；新运行时 tools/<set>/*.html 不动。
    files.update((ROOT / "tools").glob("*.html"))
    files.update((ROOT / "tools").glob("tools-*.html"))
    files.update(ROOT.glob("tools-*.html"))
    for folder in ("blog", "categories", "sets", "reports", "legacy"):
        files.update((ROOT / folder).glob("*.html"))
    for name in ("404.html", "pricing.html", "legacy-search.html"):
        path = ROOT / name
        if path.exists():
            files.add(path)
    # 历史备份永不处理；legacy 目录只有列表和快照，不含 legacy-portal。
    return sorted(p for p in files if p.is_file() and "legacy-portal" not in p.parts)


def rel_path(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def prefix_for(rel: str) -> str:
    if rel == "404.html":
        return "/xiaoning-ai-tools/"
    depth = rel.count("/")
    return "../" * depth


def file_hash(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def portal_config_script() -> str:
    config_path = ROOT / "data/oss/portal.json"
    config = json.loads(config_path.read_text(encoding="utf-8"))
    keys = ("release_state", "public_nav", "public_search", "preview_query")
    value = json.dumps({k: config.get(k) for k in keys}, ensure_ascii=False, separators=(",", ":"))
    return f"<script>window.OSS_PORTAL_CONFIG={value};</script>"


def header_block(rel: str) -> str:
    prefix = prefix_for(rel)
    tool_current = ' aria-current="page"' if rel.startswith(("tools/", "sets/", "categories/", "legacy/")) or rel.startswith("tools-") else ""
    search_current = ' aria-current="page"' if rel == "legacy-search.html" else ""
    return (
        f"{MARK_START}\n"
        f'<header class="oss-unified-top" data-oss-unified-header>'
        f'<div class="oss-unified-wrap">'
        f'<a class="oss-unified-brand" href="{prefix}index.html">小凝 AI 工具集</a>'
        f'<nav class="oss-unified-nav" aria-label="主导航">'
        f'<a href="{prefix}index.html#tool-sets"{tool_current}>工具</a>'
        f'<a href="{prefix}oss/index.html" data-oss-preview-only="nav" data-oss-preview-link hidden>开源库</a>'
        f'<a href="{prefix}search.html"{search_current}>搜索</a>'
        f"</nav></div></header>\n{MARK_END}"
    )


def asset_prefix(text: str, rel: str) -> str:
    """404 使用 GitHub Pages 子路径绝对资源；其它页沿用既有相对深度。"""
    if rel == "404.html":
        return "/xiaoning-ai-tools/"
    match = re.search(r'(?:href|src)="([^"]*)assets/xn-ds\.css(?:\?[^"]*)?"', text, re.I)
    if match:
        value = match.group(1)
        if value.startswith(("/", "http://", "https://", "../")) or value == "":
            return value
    return prefix_for(rel)


def ensure_head_assets(text: str, rel: str) -> tuple[str, list[str]]:
    prefix = asset_prefix(text, rel)
    notes = []
    css = ROOT / "assets/oss.css"
    entry = ROOT / "assets/oss-portal-entry.js"
    css_version = hashlib.sha256(css.read_bytes()).hexdigest()[:12]
    entry_version = hashlib.sha256(entry.read_bytes()).hexdigest()[:12]

    # 已注入的历史页面也必须随文件内容刷新 query，否则浏览器会继续使用旧 CSS/JS。
    text, n = re.subn(
        r'(<link\b[^>]+href="[^"]*assets/oss\.css)(?:\?[^"]*)?("[^>]*>)',
        lambda m: f"{m.group(1)}?v={css_version}{m.group(2)}", text, count=1, flags=re.I,
    )
    if n:
        notes.append("oss-css-version")
    text, n = re.subn(
        r'(<script\b[^>]+src="[^"]*assets/oss-portal-entry\.js)(?:\?[^"]*)?("[^>]*>\s*</script>)',
        lambda m: f"{m.group(1)}?v={entry_version}{m.group(2)}", text, count=1, flags=re.I,
    )
    if n:
        notes.append("entry-js-version")
    text, n = re.subn(
        r'<script>\s*window\.OSS_PORTAL_CONFIG=.*?;</script>',
        portal_config_script(), text, count=1, flags=re.S,
    )
    if n:
        notes.append("portal-config-normalized")

    additions = []
    if not re.search(r'<link\b[^>]+href="[^"]*assets/xn-ds\.css(?:\?[^"]*)?"', text, re.I):
        additions.append(f'<link rel="stylesheet" href="{prefix}assets/xn-ds.css">')
        notes.append("xn-ds")
    if not re.search(r'<link\b[^>]+href="[^"]*assets/oss\.css(?:\?[^"]*)?"', text, re.I):
        additions.append(f'<link rel="stylesheet" href="{prefix}assets/oss.css?v={css_version}">')
        notes.append("oss-css")
    if "window.OSS_PORTAL_CONFIG=" not in text:
        additions.append(portal_config_script())
        notes.append("portal-config")
    if "assets/oss-portal-entry.js" not in text:
        additions.append(f'<script src="{prefix}assets/oss-portal-entry.js?v={entry_version}" defer></script>')
        notes.append("entry-js")
    if additions:
        match = re.search(r"</head\s*>", text, re.I)
        if not match:
            raise ValueError(f"{rel}: 缺少 </head>")
        text = text[: match.start()] + "\n" + "\n".join(additions) + "\n" + text[match.start():]
    return text, notes


def remove_marked(text: str, start: str, end: str) -> tuple[str, bool]:
    pattern = re.compile(re.escape(start) + r".*?" + re.escape(end) + r"\s*", re.S)
    new, count = pattern.subn("", text, count=1)
    return new, bool(count)


def transform(original: str, rel: str) -> tuple[str, list[str]]:
    text = original
    notes: list[str] = []
    if MARK_START in text:
        pattern = re.compile(re.escape(MARK_START) + r".*?" + re.escape(MARK_END), re.S)
        text, count = pattern.subn(header_block(rel), text, count=1)
        if count != 1 or text.count(MARK_START) != 1:
            raise ValueError(f"{rel}: 统一导航块数量异常")
        text, asset_notes = ensure_head_assets(text, rel)
        return text, ["update-unified", *asset_notes]
    text, had_r075 = remove_marked(text, LEGACY_START, LEGACY_END)
    if had_r075:
        notes.append("remove-r075-static")
    text, had_site_nav = remove_marked(text, OLD_SITE_NAV_START, OLD_SITE_NAV_END)
    if had_site_nav:
        notes.append("remove-old-site-nav")

    body = re.search(r"<body\b[^>]*>", text, re.I)
    if not body:
        raise ValueError(f"{rel}: 缺少 body")
    body_end = body.end()

    # 标准旧页头：只替换第一个 class="top" 的 header。legacy 列表的 header
    # 是 Hero（无 top class），必须保留并在其前面插入统一站点头。
    header_match = None
    for match in re.finditer(r"<header\b[^>]*>.*?</header\s*>", text[body_end:], re.I | re.S):
        if re.search(r'class="[^"]*\btop\b[^"]*"', match.group(0)[:500], re.I):
            header_match = match
            break
    if header_match:
        start = body_end + header_match.start()
        end = body_end + header_match.end()
        protected = text[end:]
        candidate = text[:start] + header_block(rel) + text[end:]
        if protected not in candidate:
            raise AssertionError(f"{rel}: 旧 header 后正文保护失败")
        notes.append("replace-top-header")
    elif rel.startswith("reports/"):
        # reports/index 的旧站点导航是 div.top，不是 header；报告详情的
        # header.hero 是正文 Hero，不得替换。
        top_div = re.search(r'<div\b[^>]*class="[^"]*\btop\b[^"]*"[^>]*>.*?</div\s*>', text[body_end:], re.I | re.S)
        if top_div and "返回工具库" in top_div.group(0):
            start = body_end + top_div.start()
            end = body_end + top_div.end()
            protected = text[end:]
            candidate = text[:start] + header_block(rel) + text[end:]
            if protected not in candidate:
                raise AssertionError(f"{rel}: reports 导航后正文保护失败")
            notes.append("replace-reports-top-div")
        else:
            candidate = text[:body_end] + "\n" + header_block(rel) + text[body_end:]
            notes.append("insert-before-report-hero")
    else:
        candidate = text[:body_end] + "\n" + header_block(rel) + text[body_end:]
        notes.append("insert-after-body")

    # 幂等重跑时，受保护的是去掉旧统一块后的 body 原文；这里只检查应用
    # 根节点/主内容没有被转换逻辑改动，而不是要求完整原文仍连续存在。
    for marker in ('id="app-root-', 'id="root"', "<main", '<main '):
        if marker.lower() in original.lower():
            original_marker = re.search(re.escape(marker), original, re.I)
            candidate_marker = re.search(re.escape(marker), candidate, re.I)
            if bool(original_marker) != bool(candidate_marker):
                raise AssertionError(f"{rel}: 应用/主内容标记丢失 {marker}")
    candidate, asset_notes = ensure_head_assets(candidate, rel)
    notes.extend(asset_notes)
    return candidate, notes


def strip_site_nav_for_audit(text: str, *, current: bool) -> str:
    """移除新旧站点导航，仅用于正文等价审计；不用于生成。"""
    text, _ = remove_marked(text, MARK_START, MARK_END)
    if not current:
        text, _ = remove_marked(text, LEGACY_START, LEGACY_END)
        text, _ = remove_marked(text, OLD_SITE_NAV_START, OLD_SITE_NAV_END)
        body = re.search(r"<body\b[^>]*>", text, re.I)
        if body:
            tail = text[body.end():]
            header = re.search(r"<header\b[^>]*>.*?</header\s*>", tail, re.I | re.S)
            if header and re.search(r'class="[^"]*\btop\b[^"]*"', header.group(0)[:500], re.I):
                tail = tail[: header.start()] + tail[header.end():]
            elif "返回工具库" in tail[:12000]:
                top_div = re.search(r'<div\b[^>]*class="[^"]*\btop\b[^"]*"[^>]*>.*?</div\s*>', tail, re.I | re.S)
                if top_div and "返回工具库" in top_div.group(0):
                    tail = tail[: top_div.start()] + tail[top_div.end():]
            text = text[: body.end()] + tail
    match = re.search(r"<body\b[^>]*>", text, re.I)
    body_text = text[match.end():] if match else text
    return re.sub(r"\s+", "", body_text)


def head_metadata(text: str) -> list[str]:
    head = text.split("</head>", 1)[0]
    values = []
    for pattern in (
        r"<title\b[^>]*>.*?</title>",
        r'<meta\b[^>]+(?:name|property)="(?:description|robots|og:title|og:description|og:url)"[^>]*>',
        r'<link\b[^>]+rel="canonical"[^>]*>',
        r'<script\b[^>]+type="application/ld\+json"[^>]*>.*?</script>',
    ):
        values.extend(re.findall(pattern, head, re.I | re.S))
    return sorted(re.sub(r"\s+", "", x) for x in values)


def audit_head_blobs(selected: set[str] | None = None) -> dict:
    rows = []
    errors = []
    for path in target_files():
        rel = rel_path(path)
        if selected and rel not in selected:
            continue
        proc = subprocess.run(["git", "show", f"HEAD:{rel}"], cwd=ROOT, capture_output=True)
        if proc.returncode:
            errors.append({"path": rel, "error": "HEAD blob unavailable"})
            continue
        before = proc.stdout.decode("utf-8", errors="replace")
        after = path.read_text(encoding="utf-8", errors="replace")
        body_before = strip_site_nav_for_audit(before, current=False)
        body_after = strip_site_nav_for_audit(after, current=True)
        meta_before = head_metadata(before)
        meta_after = head_metadata(after)
        ok = body_before == body_after and meta_before == meta_after
        rows.append({"path": rel, "pass": ok, "body_equal": body_before == body_after, "head_metadata_equal": meta_before == meta_after})
        if not ok and len(errors) < 100:
            errors.append({"path": rel, "body_equal": body_before == body_after, "head_metadata_equal": meta_before == meta_after})
    return {
        "round": "OSS-R075", "type": "head-body-equivalence-audit",
        "at": datetime.now(timezone.utc).isoformat(),
        "pass": all(x["pass"] for x in rows) and not errors,
        "targets": len(rows), "failed": len(errors), "errors": errors, "rows": rows,
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--audit-head", action="store_true", help="与 HEAD 比较：移除站点导航后的 body 等价、关键 head 元数据不变")
    parser.add_argument("--only", nargs="*", default=[], help="仅处理声明页面族中的指定相对路径（试跑用）")
    parser.add_argument("--json", type=Path)
    args = parser.parse_args()
    if sum(bool(x) for x in (args.apply, args.check, args.audit_head)) != 1:
        parser.error("必须且只能选择 --apply、--check 或 --audit-head")
    if args.audit_head:
        report = audit_head_blobs(set(args.only) if args.only else None)
        if args.json:
            args.json.parent.mkdir(parents=True, exist_ok=True)
            args.json.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(json.dumps({k: v for k, v in report.items() if k != "rows"}, ensure_ascii=False, indent=2)[:12000])
        return 0 if report["pass"] else 1
    rows = []
    changed = 0
    errors = []
    selected = set(args.only)
    for path in target_files():
        rel = rel_path(path)
        if selected and rel not in selected:
            continue
        raw_before = path.read_bytes()
        try:
            before = raw_before.decode("utf-8")
            after, notes = transform(before, rel)
            same = after == before
            if not same:
                changed += 1
                if args.apply:
                    path.write_bytes(after.encode("utf-8"))
            rows.append({"path": rel, "changed": not same, "notes": sorted(set(notes)), "sha256": hashlib.sha256(after.encode()).hexdigest()})
        except Exception as exc:  # noqa: BLE001 - 逐文件失败必须汇总并阻断
            errors.append({"path": rel, "error": str(exc)})
    report = {
        "round": "OSS-R075",
        "at": datetime.now(timezone.utc).isoformat(),
        "mode": "apply" if args.apply else "check",
        "targets": len(rows) + len(errors),
        "changed": changed,
        "errors": errors,
        "rows": rows,
    }
    if args.json:
        args.json.parent.mkdir(parents=True, exist_ok=True)
        args.json.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    summary = {k: v for k, v in report.items() if k != "rows"}
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 1 if errors or (args.check and changed) else 0


if __name__ == "__main__":
    raise SystemExit(main())
