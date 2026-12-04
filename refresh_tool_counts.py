#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""刷新全站工具计数与搜索索引（单一真源 = 容器页 TOOLS）。

不重建页面、不改样式/结构，只做数值与搜索条目的定向刷新：
  - utility/index.html：总数（1041→N）、本地工具数、各工具集卡片计数
  - index.html：实用工具箱总数、各工具集卡片计数
  - search.html：本地工具条目（u 含 "#/"）按容器页重建
  - llms.txt：工具集组数/工具数

用法：python3 refresh_tool_counts.py [--dry-run]
"""
import argparse
import glob
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))


def page_counts():
    out = {}
    for pat in ("sets/*.html", "tools-*.html"):
        for p in sorted(glob.glob(os.path.join(HERE, pat))):
            s = open(p, encoding="utf-8", errors="replace").read()
            items = re.findall(r'"key":\s*"([^"]+)"\s*,\s*"name":\s*"([^"]+)"', s)
            if not items:
                items = re.findall(r"\bkey:\s*['\"]([^'\"]+)['\"]\s*,\s*name:\s*['\"]([^'\"]+)['\"]", s)
            rel = os.path.relpath(p, HERE).replace(os.sep, "/")
            out[rel] = {"count": len(items), "items": items}
    return out


PAGE_LOCAL_PATTERNS = [
    (r"（(\d+) 个工具）", r"（{n} 个工具）"),
    (r">(\d+) 个工具 ·", r">{n} 个工具 ·"),
    (r"· (\d+) 个工具 ·", r"· {n} 个工具 ·"),
    (r"共 (\d+) 个工具", r"共 {n} 个工具"),
    (r"(\d+) 个本地([^\s，。·]{0,12}?)工具", r"{n} 个本地\2工具"),
    (r'<span class="pill">(\d+) 个工具</span>', r'<span class="pill">{n} 个工具</span>'),
]


def catalog_count():
    apps = json.load(open(os.path.join(HERE, "data", "apps.json"), encoding="utf-8"))
    return sum(1 for a in apps if a.get("cat") == "实用工具")


def replace_card_counts(text, counts, pre):
    def sub(m):
        fn = m.group(1)
        n = counts.get(fn, {}).get("count")
        if n is None:
            return m.group(0)
        return re.sub(r"（\d+ 工具）", f"（{n} 工具）", m.group(0), count=1)
    pat = re.compile(r'<a href="' + re.escape(pre) + r'((?:tools-[a-z0-9-]+|sets/[a-z0-9-]+)\.html)"[^>]*>[\s\S]{0,260}?</a>')
    return pat.sub(sub, text)


def rebuild_search(text, counts):
    m = re.search(r"const D=(\[.*?\]);", text, re.S)
    if not m:
        return text, 0
    data = json.loads(m.group(1))
    apps = [x for x in data if "#/" not in str(x.get("u", ""))]
    local = []
    for pat, prefix in (("sets/*.html", "sets/"), ("tools-*.html", "")):
        for p in sorted(glob.glob(os.path.join(HERE, pat))):
            s = open(p, encoding="utf-8", errors="replace").read()
            t = re.search(r"<title>(.*?)</title>", s, re.S)
            page = (t.group(1) if t else "").split(" · ")[0].strip()
            rel = os.path.relpath(p, HERE).replace(os.sep, "/")
            for k, n in counts[rel]["items"]:
                local.append({"n": n, "d": f"{page}里的本地小工具", "c": "实用工具",
                              "g": f"工具集 · {page}", "u": f"{rel}#/{k}", "p": "免费"})
    new = json.dumps(apps + local, ensure_ascii=False).replace("</", "<\\/")
    return text.replace(m.group(1), new, 1), len(local)


def sync_meta(text, count, items):
    """同步页面 meta 描述与 ld+json CollectionPage 的工具数/清单。"""
    text = re.sub(r"共 \d+ 个免费工具", f"共 {count} 个免费工具", text)

    def fix_json(m):
        try:
            data = json.loads(m.group(1))
        except Exception:
            return m.group(0)
        if not isinstance(data, dict) or not isinstance(data.get("hasPart"), dict):
            return m.group(0)
        hp = data["hasPart"]
        old = hp.get("itemListElement")
        if not isinstance(old, list) or not old or not isinstance(old[0], dict):
            return m.group(0)
        base = str(old[0].get("url", "")).split("#/")[0]
        if not base:
            return m.group(0)
        hp["numberOfItems"] = count
        hp["itemListElement"] = [
            {"@type": "ListItem", "position": i + 1, "name": n, "url": f"{base}#/{k}"}
            for i, (k, n) in enumerate(items)
        ]
        if isinstance(data.get("description"), str):
            data["description"] = re.sub(r"共 \d+ 个免费工具", f"共 {count} 个免费工具", data["description"])
        return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + "</script>"

    return re.sub(r'<script type="application/ld\+json">([\s\S]*?)</script>', fix_json, text)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    counts = page_counts()
    n_local = sum(v["count"] for v in counts.values())
    n_catalog = catalog_count()
    n_apps_all = len(json.load(open(os.path.join(HERE, "data", "apps.json"), encoding="utf-8")))
    total = n_catalog + n_local
    sets_total = sum(v["count"] for k, v in counts.items() if k.startswith("sets/"))
    self_total = sum(v["count"] for k, v in counts.items() if not k.startswith("sets/"))
    changes = {}
    targets = ["utility/index.html", "index.html", "search.html", "llms.txt"]
    for rel in targets:
        p = os.path.join(HERE, rel)
        if not os.path.isfile(p):
            continue
        t = open(p, encoding="utf-8").read()
        o = t
        if rel.startswith("utility/"):
            t = re.sub(r"（\d+ 个免费工具）", f"（{total} 个免费工具）", t)
            t = re.sub(r"共 \d+ 个：", f"共 {total} 个：", t)
            t = re.sub(r"<small>\d+ 个 · 免费</small>", f"<small>{total} 个 · 免费</small>", t)
            t = re.sub(r"在 \d+ 个工具中搜索", f"在 {total} 个工具中搜索", t)
            t = re.sub(r"本地工具集（\d+ 组 / \d+ 个工具", f"本地工具集（42 组 / {n_local} 个工具", t)
            t = re.sub(r"还含 \d+ 个 GitHub 自建工具集", f"还含 {n_local} 个 GitHub 自建工具集", t)
            t = re.sub(r'"name": "实用工具箱（\d+ 个 · 免费）"', f'"name": "实用工具箱（{total} 个 · 免费）"', t)
            t = re.sub(r"工具（\d+ 个 · 免费）", f"工具（{total} 个 · 免费）", t)
            t = replace_card_counts(t, counts, "../")
        elif rel == "index.html":
            t = re.sub(r"(<b>)\d+(<small>个工具</small></b><span>实用)", lambda m: m.group(1)+str(total)+m.group(2), t)
            t = replace_card_counts(t, counts, "")
        elif rel == "search.html":
            t, n = rebuild_search(t, counts)
            if t != o:
                changes["search_entries"] = n
        elif rel == "llms.txt":
            t = re.sub(r"42 组 / \d+ 个工具", f"42 组 / {n_local} 个工具", t)
            t = re.sub(r"33 组 / \d+ 个免费工具", f"33 组 / {self_total} 个免费工具", t)
            t = re.sub(r"9 组 / \d+ 个免费工具", f"9 组 / {sets_total} 个免费工具", t)
            t = re.sub(r"目录 \d+ 个工具，另含本地工具集内单个小工具 \d+ 个，站内搜索合计 \d+ 条",
                       f"目录 {n_apps_all} 个工具，另含本地工具集内单个小工具 {n_local} 个，站内搜索合计 {n_apps_all + n_local} 条", t)
            t = t.replace("1041", str(total))
        if t != o:
            changes[rel] = True
            if not args.dry_run:
                open(p, "w", encoding="utf-8").write(t)
    page_local = []
    for rel, info in counts.items():
        p = os.path.join(HERE, rel)
        t = open(p, encoding="utf-8").read()
        o = t
        for pat, rep in PAGE_LOCAL_PATTERNS:
            t = re.sub(pat, rep.format(n=info["count"]), t)
        t = sync_meta(t, info["count"], info["items"])
        if t != o:
            page_local.append(rel)
            if not args.dry_run:
                open(p, "w", encoding="utf-8").write(t)
    if page_local:
        changes["page_local"] = page_local
    print(("DRY-RUN " if args.dry_run else "") + f"catalog={n_catalog} local={n_local} total={total} sets={sets_total} self={self_total} changed={list(changes)}")


if __name__ == "__main__":
    main()
