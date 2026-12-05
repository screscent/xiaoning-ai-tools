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
    text = text.replace(m.group(1), new, 1)
    # 标题/头图/统计卡计数同源刷新（R1638 修复：此处曾长期停留在 1172/1041）
    total = len(apps) + len(local)
    free = sum(1 for x in apps + local if str(x.get("p", "")) == "免费")
    paid = total - free
    text = re.sub(r"搜索全部工具（\d+ 个）", f"搜索全部工具（{total} 个）", text)
    text = re.sub(r"在 \d+ 个工具中", f"在 {total} 个工具中", text)
    text = re.sub(r"<h1>搜索工具<small>\d+ 个</small></h1>", f"<h1>搜索工具<small>{total} 个</small></h1>", text)
    text = re.sub(r"<b>\d+</b><span>工具总数</span>", f"<b>{total}</b><span>工具总数</span>", text)
    text = re.sub(r"<b>\d+</b><span>免费工具</span>", f"<b>{free}</b><span>免费工具</span>", text)
    text = re.sub(r"<b>\d+</b><span>付费工具</span>", f"<b>{paid}</b><span>付费工具</span>", text)
    text = re.sub(r'<option value="实用工具">实用工具（\d+）</option>', f'<option value="实用工具">实用工具（{free}）</option>', text)
    return text, len(local)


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
    apps_all = json.load(open(os.path.join(HERE, "data", "apps.json"), encoding="utf-8"))
    n_apps_all = len(apps_all)
    total = n_catalog + n_local
    sets_total = sum(v["count"] for k, v in counts.items() if k.startswith("sets/"))
    self_total = sum(v["count"] for k, v in counts.items() if not k.startswith("sets/"))
    n_containers = len(counts)
    n_sets_pages = sum(1 for k in counts if k.startswith("sets/"))
    n_self_pages = n_containers - n_sets_pages
    n_ai = n_apps_all - n_catalog
    agent_rows = json.load(open(os.path.join(HERE, "data", "agent_tools.json"), encoding="utf-8"))
    n_agent_first = sum(1 for a in agent_rows if str(a.get("gh", "")).startswith("tools-agent.html"))
    changes = {}
    targets = ["utility/index.html", "index.html", "search.html", "llms.txt", "ai/index.html", "tools-agent.html", "pricing.html"]
    price_counts = {p: sum(1 for a in apps_all if a.get("price") == p) for p in (0, 1, 2, 3)}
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
            t = re.sub(r"本地工具集（\d+ 组 / \d+ 个工具", f"本地工具集（{n_containers} 组 / {n_local} 个工具", t)
            t = re.sub(r"还含 \d+ 个 GitHub 自建工具集", f"还含 {n_local} 个 GitHub 自建工具集", t)
            t = re.sub(r'"name": "实用工具箱（\d+ 个 · 免费）"', f'"name": "实用工具箱（{total} 个 · 免费）"', t)
            t = re.sub(r"工具（\d+ 个 · 免费）", f"工具（{total} 个 · 免费）", t)
            t = re.sub(r"\d+ 个 agent 优先工具", f"{n_agent_first} 个 agent 优先工具", t)
            t = replace_card_counts(t, counts, "../")
        elif rel == "index.html":
            t = re.sub(r"(<b>)\d+(<small>个工具</small></b><span>实用)", lambda m: m.group(1)+str(total)+m.group(2), t)
            t = re.sub(r"(<b>)\d+(</b><span>免费与 AI 工具总数)", lambda m: m.group(1)+str(n_apps_all + n_local)+m.group(2), t)
            t = re.sub(r"全站搜索 \d+", f"全站搜索 {n_apps_all + n_local}", t)
            t = re.sub(r'(<span id="xnq-cnt">)共 \d+ 个工具集', lambda m: m.group(1) + f"共 {n_containers} 个工具集", t)
            t = re.sub(r"本地工具集（\d+ 个工具 · GitHub 自建）", f"本地工具集（{sets_total} 个工具 · GitHub 自建）", t)
            t = re.sub(r"本站自建工具集（\d+ 工具 · 独立直发）", f"本站自建工具集（{self_total} 工具 · 独立直发）", t)
            t = re.sub(r"\d+ 个 agent 优先工具", f"{n_agent_first} 个 agent 优先工具", t)
            t = replace_card_counts(t, counts, "")
        elif rel == "ai/index.html":
            t = re.sub(r'(<span id="aic">)共 \d+ 个', lambda m: m.group(1) + f"共 {n_ai} 个", t)
        elif rel == "tools-agent.html":
            t = re.sub(r"\d+ 个 agent 优先工具", f"{n_agent_first} 个 agent 优先工具", t)
            t = re.sub(r"· \d+ 个纯前端工具", f"· {counts['tools-agent.html']['count']} 个纯前端工具", t)
        elif rel == "pricing.html":
            t = re.sub(r"(<h1>价格与使用说明<small>)\d+( 个工具</small>)", lambda m: m.group(1) + str(n_apps_all) + m.group(2), t)
            t = re.sub(r'(<tr class="pz-free"><td><span class="pz-tag">免费</span></td><td>)\d+( 个</td>)',
                       lambda m: m.group(1) + str(price_counts[0]) + m.group(2), t)
            for pv in (1, 2, 3):
                pat = r'(<span class="pz-tag">¥' + str(pv) + r'</span></td><td>)\d+( 个</td>)'
                t = re.sub(pat, lambda m, c=price_counts[pv]: m.group(1) + str(c) + m.group(2), t)
        elif rel == "search.html":
            t, n = rebuild_search(t, counts)
            if t != o:
                changes["search_entries"] = n
        elif rel == "llms.txt":
            t = re.sub(r"(## 工具集（)\d+ 组 / \d+ 个免费工具", rf"\g<1>{n_sets_pages} 组 / {sets_total} 个免费工具", t)
            t = re.sub(r"(## 自建工具集（)\d+ 组 / \d+ 个免费工具", rf"\g<1>{n_self_pages} 组 / {self_total} 个免费工具", t)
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
    # 分类页与 llms 分类行的计数（真源：data/apps.json 的 cat 分组）
    cat_pages = {
        "categories/dev.html": "研发效率",
        "categories/ecommerce.html": "电商客服",
        "categories/family-pet.html": "亲子宠物",
        "categories/job.html": "求职面试",
        "categories/life.html": "生活家庭",
        "categories/media.html": "自媒体运营",
        "categories/office.html": "职场办公",
        "categories/study.html": "学生教育",
        "categories/utility.html": "实用工具",
    }
    apps_all = json.load(open(os.path.join(HERE, "data", "apps.json"), encoding="utf-8"))
    cat_counts = {}
    for a in apps_all:
        cat_counts[a.get("cat")] = cat_counts.get(a.get("cat"), 0) + 1
    cat_changed = []
    for rel, cat in cat_pages.items():
        p = os.path.join(HERE, rel)
        if not os.path.isfile(p):
            continue
        n = cat_counts.get(cat, 0)
        t = open(p, encoding="utf-8").read()
        o = t
        if rel == "categories/utility.html":
            t = re.sub(r"（\d+ 个免费本地工具）", f"（{n} 个免费本地工具）", t)
            t = re.sub(r"共 \d+ 个纯前端工具", f"共 {n} 个纯前端工具", t)
        else:
            t = re.sub(r"（\d+ 个）", f"（{n} 个）", t)
            t = re.sub(r"共 \d+ 个工具", f"共 {n} 个工具", t)
        t = re.sub(r"<small>\d+ 个</small>", f"<small>{n} 个</small>", t)
        t = re.sub(r"在 \d+ 个工具中筛选", f"在 {n} 个工具中筛选", t)
        t = re.sub(r'(<span id="ptc">)共 \d+ 个', lambda m: m.group(1) + f"共 {n} 个", t)
        if t != o:
            cat_changed.append(rel)
            if not args.dry_run:
                open(p, "w", encoding="utf-8").write(t)
    lp = os.path.join(HERE, "llms.txt")
    if os.path.isfile(lp):
        t = open(lp, encoding="utf-8").read()
        o = t
        for rel, cat in cat_pages.items():
            slug = os.path.basename(rel)
            n = cat_counts.get(cat, 0)
            pat = r"(\]\([^)]*categories/" + re.escape(slug) + r"\)[^\n]*?（)\d+( 个）)"
            t = re.sub(pat, lambda m, n=n: m.group(1) + str(n) + m.group(2), t)
        if t != o:
            changes["llms.txt"] = True
            if not args.dry_run:
                open(lp, "w", encoding="utf-8").write(t)
    if cat_changed:
        changes["category_pages"] = cat_changed
    print(("DRY-RUN " if args.dry_run else "") + f"catalog={n_catalog} local={n_local} total={total} sets={sets_total} self={self_total} changed={list(changes)}")


if __name__ == "__main__":
    main()
