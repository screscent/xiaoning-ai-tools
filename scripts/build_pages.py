#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""IA v3 页面生成器（R1 试点）

用法：
  python3 scripts/build_pages.py --init          # 从 42 个容器抽取 registry
  python3 scripts/build_pages.py --build         # 生成 jsonx 试点页 + json 分类页
  python3 scripts/build_pages.py --check         # 校验注册表计数
"""
import argparse, glob, json, os, re, html, hashlib

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(HERE, "data", "registry")
PILOT = ["fmt", "min", "lint", "esc", "keys", "flat", "unflat", "sortkeys", "uniq", "jsonnum"]

AUTHOR_HTML = """<div class="author-block">
<p><strong>人类作者</strong>：月牙寂（龚浩华）｜联系：15980989344｜邮箱：29185807@qq.com｜微信公众号：月牙寂</p>
<p><strong>Agent 作者</strong>：月绡凝（小凝）</p>
</div>"""

CATS = [
    ("dev", "开发与代码", "写代码、查规范、处理文本差异"),
    ("format", "格式与编码", "编码、进制、哈希、URL/路径/XML"),
    ("json", "JSON 与数据", "JSON/YAML、CSV 与表格数据"),
    ("text", "文本与内容", "清洗、排版、分析、Markdown"),
    ("matheng", "数学与工程", "数学计算、单位换算、工程计算"),
    ("finance", "财务与职场", "财务计算与薪资职场"),
    ("design", "图像与设计", "图片处理、颜色与前端样式"),
    ("life", "健康与生活", "健康、生活、出行"),
    ("security", "安全与隐私", "安全校验、脱敏与隐私"),
    ("time", "时间与日程", "日期、时间与时区"),
    ("network", "网络与系统", "IP、子网、端口与网络计算"),
    ("agent", "Agent 与 AI", "Agent 工具与 AI 辅助"),
]

# toolset: (category, scenario_id, scenario_name)
TS_MAP = {
    "regex": ("dev", "regex-diff", "正则与差异"),
    "diff": ("dev", "regex-diff", "正则与差异"),
    "codegen": ("dev", "codegen-ref", "代码生成与速查"),
    "devref": ("dev", "codegen-ref", "代码生成与速查"),
    "encode": ("format", "encoding-base", "编码与 Base"),
    "encoding": ("format", "encoding-base", "编码与 Base"),
    "codec": ("format", "encoding-base", "编码与 Base"),
    "base": ("format", "base-hash", "进制与哈希"),
    "num": ("format", "base-hash", "进制与哈希"),
    "hash": ("format", "base-hash", "进制与哈希"),
    "url": ("format", "url-path-xml", "URL/路径/XML"),
    "path": ("format", "url-path-xml", "URL/路径/XML"),
    "xml": ("format", "url-path-xml", "URL/路径/XML"),
    "jsonx": ("json", "json-yaml", "JSON/YAML"),
    "jsonyaml": ("json", "json-yaml", "JSON/YAML"),
    "json-codegen": ("json", "json-yaml", "JSON/YAML"),
    "csv": ("json", "csv-table", "CSV/表格"),
    "csvx": ("json", "csv-table", "CSV/表格"),
    "clean": ("text", "clean-format", "清洗与格式"),
    "textfmt": ("text", "clean-format", "清洗与格式"),
    "textanalysis": ("text", "text-analysis", "分析与统计"),
    "markdown": ("text", "markdown-entity", "Markdown/实体"),
    "entity": ("text", "markdown-entity", "Markdown/实体"),
    "text": ("text", "markdown-entity", "Markdown/实体"),
    "math": ("matheng", "math", "数学"),
    "unit": ("matheng", "units", "单位"),
    "engunit": ("matheng", "engineering", "工程"),
    "finance": ("finance", "finance", "财务"),
    "salary": ("finance", "salary", "薪资"),
    "imageproc": ("design", "image", "图片"),
    "image": ("design", "image", "图片"),
    "color": ("design", "color", "颜色与样式"),
    "health": ("life", "health", "健康"),
    "life": ("life", "life", "生活"),
    "travel": ("life", "travel", "出行"),
    "sec": ("security", "sec", "安全"),
    "verify": ("security", "verify", "校验"),
    "privacy": ("security", "privacy", "隐私"),
    "date": ("time", "date", "日期"),
    "time": ("time", "time", "时间"),
    "netcalc": ("network", "network", "网络计算"),
    "agent": ("agent", "agent", "Agent 工具"),
}


def read_text(p):
    return open(p, encoding="utf-8", errors="replace").read()


def parse_tools(p):
    s = read_text(p)
    m = re.search(r"const\s+TOOLS\s*=\s*(\[.*?\]);", s, re.S)
    if not m:
        return []
    try:
        return json.loads(m.group(1))
    except Exception:
        # 兼容 sets/json-codegen 的 JS 对象字面量（单引号/无引号键）
        items = re.findall(r"\{\s*key\s*:\s*'([^']+)'\s*,\s*name\s*:\s*'([^']+)'\s*,\s*desc\s*:\s*'([^']*)'", m.group(1))
        return [{"key": k, "name": n, "desc": d} for k, n, d in items]


def page_title(p):
    s = read_text(p)
    m = re.search(r"<title>(.*?)</title>", s, re.S)
    if not m:
        return os.path.basename(p).replace(".html", "")
    return m.group(1).split(" · ")[0].strip()


def toolset_id(path):
    rel = os.path.relpath(path, HERE).replace(os.sep, "/")
    if rel.startswith("sets/"):
        return os.path.basename(rel).replace("tools-", "").replace(".html", "")
    return os.path.basename(rel).replace("tools-", "").replace(".html", "")


def legacy_page(path):
    rel = os.path.relpath(path, HERE).replace(os.sep, "/")
    return rel


def init_registry():
    os.makedirs(REG, exist_ok=True)
    cats = [{"id": i, "name": n, "desc": d, "order": k + 1, "status": "active"} for k, (i, n, d) in enumerate(CATS)]
    toolsets, tools = [], []
    paths = sorted(glob.glob(os.path.join(HERE, "tools-*.html"))) + sorted(glob.glob(os.path.join(HERE, "sets", "*.html")))
    seen = set()
    for p in paths:
        tid = toolset_id(p)
        if tid in seen or tid not in TS_MAP:
            continue
        seen.add(tid)
        cat, scen, sname = TS_MAP[tid]
        name = page_title(p).replace("工具合集", "").strip() or tid
        arr = parse_tools(p)
        toolsets.append({"id": tid, "name": name, "category": cat, "scenario": scen,
                         "scenario_name": sname, "desc": "", "order": len(toolsets) + 1,
                         "legacy": legacy_page(p), "count": len(arr)})
        for t in arr:
            key = t.get("key")
            if not key:
                continue
            tools.append({"id": key, "name": t.get("name", key), "desc": t.get("desc", ""),
                          "toolset": tid, "status": "migrated" if (tid == "jsonx" and key in PILOT) else "pending",
                          "tags": []})
    json.dump(cats, open(os.path.join(REG, "categories.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(toolsets, open(os.path.join(REG, "toolsets.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(tools, open(os.path.join(REG, "tools.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("categories", len(cats), "toolsets", len(toolsets), "tools", len(tools))


def load(name):
    return json.load(open(os.path.join(REG, name), encoding="utf-8"))


def esc(s):
    return html.escape(str(s or ""))


def page_shell(title, desc, rel, body, canonical=""):
    css = rel + "assets/tool-page.css"
    return f"""<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title><meta name="description" content="{esc(desc)}">
<link rel="canonical" href="https://screscent.github.io/xiaoning-ai-tools/{canonical}">
<link rel="stylesheet" href="{css}">
</head><body>
<header class="top"><div class="wrap"><a class="brand" href="{rel}index.html">小凝 AI 工具集</a>
<nav><a href="{rel}index.html">门户</a><a href="{rel}search.html">搜索</a></nav></div></header>
<main class="wrap">{body}</main>
<footer class="wrap site-footer">{AUTHOR_HTML}<p class="muted">纯前端本地运行 · 数据不上传 · 免费使用</p></footer>
</body></html>"""


def build_tool_page(tool, toolset, cat, rel):
    related = [t for t in load("tools.json") if t["toolset"] == toolset["id"] and t["id"] != tool["id"]][:4]
    rel_html = "".join(f'<a class="chip" href="{rel}tools/{toolset["id"]}/{t["id"]}.html">{esc(t["name"])}</a>' for t in related if t["status"] == "migrated")
    body = f"""
<div class="crumb"><a href="{rel}index.html">首页</a> / <a href="{rel}c/{cat['id']}/index.html">{esc(cat['name'])}</a> / <a href="{rel}tools/{toolset['id']}/index.html">{esc(toolset['name'])}</a> / {esc(tool['name'])}</div>
<h1>{esc(tool['name'])}</h1><p class="lead">{esc(tool['desc'])}</p>
<p class="author-line">人类作者：月牙寂（龚浩华） · Agent 作者：月绡凝（小凝）</p>
<section class="panel">
  <label for="in">输入</label>
  <textarea id="in" spellcheck="false" placeholder="粘贴内容后点击运行；多参数工具按说明用逗号或首行传入"></textarea>
  <div class="actions"><button id="run" class="primary">运行</button><button id="copy">复制结果</button><span id="msg" class="msg"></span></div>
  <label for="out">结果</label><pre id="out"></pre>
</section>
<section class="panel"><h2>相关工具</h2><div class="chips">{rel_html or '<span class="muted">暂无</span>'}</div></section>
<script src="{rel}assets/toolsets/{toolset['id']}.js"></script>
<script src="{rel}assets/tool-runtime.js"></script>
<script>window.TOOL_PAGE={json.dumps({'key': tool['id']}, ensure_ascii=False)};</script>
"""
    return page_shell(tool["name"] + " · 小凝 AI 工具集", tool["desc"], rel, body, f"tools/{toolset['id']}/{tool['id']}.html")


def build_toolset_page(ts, tools, cat, rel):
    cards = []
    for t in tools:
        href = f"{rel}tools/{ts['id']}/{t['id']}.html" if t["status"] == "migrated" else f"{rel}{ts['legacy']}#/{t['id']}"
        badge = "新页" if t["status"] == "migrated" else "旧版"
        cards.append(f'<a class="card" href="{href}"><span class="badge {t["status"]}">{badge}</span><h3>{esc(t["name"])}</h3><p>{esc(t["desc"])}</p><span class="more">打开 →</span></a>')
    body = f"""
<div class="crumb"><a href="{rel}index.html">首页</a> / <a href="{rel}c/{cat['id']}/index.html">{esc(cat['name'])}</a> / {esc(ts['name'])}</div>
<h1>{esc(ts['name'])}</h1><p class="lead">{esc(cat['desc'])} · 共 {len(tools)} 个工具</p>
<div class="search"><input id="q" placeholder="在本工具集内搜索…"><span id="cnt" class="muted">{len(tools)} 个</span></div>
<section class="grid" id="grid">{''.join(cards)}</section>
<script>const q=document.getElementById('q'),cards=[...document.querySelectorAll('.card')],cnt=document.getElementById('cnt');q.addEventListener('input',()=>{{const v=q.value.trim().toLowerCase();let n=0;cards.forEach(c=>{{const ok=!v||c.textContent.toLowerCase().includes(v);c.style.display=ok?'':'none';if(ok)n++;}});cnt.textContent=n+' 个';}});</script>
"""
    return page_shell(ts["name"] + " · 工具集", f"{ts['name']} 共 {len(tools)} 个免费工具", rel, body, f"tools/{ts['id']}/index.html")


def build_category_page(cat, toolsets, rel):
    groups = {}
    for ts in toolsets:
        if ts["category"] != cat["id"]:
            continue
        groups.setdefault(ts["scenario"], {"name": ts["scenario_name"], "items": []})["items"].append(ts)
    blocks = []
    for g in sorted(groups.values(), key=lambda x: min(i["order"] for i in x["items"])):
        cards = "".join(f'<a class="card" href="{rel}tools/{ts["id"]}/index.html"><h3>{esc(ts["name"])}</h3><p>{ts["count"]} 个工具</p><span class="more">进入 →</span></a>' for ts in g["items"])
        blocks.append(f'<section class="group"><h2>{esc(g["name"])}</h2><div class="grid">{cards}</div></section>')
    total = sum(ts["count"] for ts in toolsets if ts["category"] == cat["id"])
    body = f"""
<div class="crumb"><a href="{rel}index.html">首页</a> / {esc(cat['name'])}</div>
<h1>{esc(cat['name'])}</h1><p class="lead">{esc(cat['desc'])} · 共 {total} 个工具</p>
{''.join(blocks)}
"""
    return page_shell(cat["name"] + " · 分类", f"{cat['name']}：{cat['desc']}", rel, body, f"c/{cat['id']}/index.html")


def build_portal_preview(cats, toolsets):
    counts = {cid: sum(ts["count"] for ts in toolsets if ts["category"] == cid) for cid in cats}
    cards = "".join(
        f'<a class="card" href="../c/{c["id"]}/index.html"><h3>{esc(c["name"])}</h3><p>{esc(c["desc"])}</p><span class="more">{counts[c["id"]]} 个工具 →</span></a>'
        for c in cats.values())
    body = f"""
<div class="hero"><h1>小凝 AI 工具集</h1><p class="lead">免费、纯前端、本地运行：12 个分类 / 42 个工具集 / 1087 个工具。</p>
<form class="search" action="../search.html" method="get"><input name="q" placeholder="搜索工具，如 JSON / 编码 / 单位"><button class="primary" type="submit">搜索</button></form></div>
<section class="group"><h2>工具分类</h2><div class="grid">{cards}</div></section>
<section class="group"><h2>博客</h2><div class="card"><h3>月牙寂的博客</h3><p>工具更新、工程实践与生活记录。</p><a class="more" href="../blog/">进入博客 →</a></div></section>
"""
    return page_shell("小凝 AI 工具集 · 新版门户预览", "免费纯前端工具集：12 分类 / 42 工具集 / 1087 工具", "../", body, "v3/index.html")


def build():
    cats = {c["id"]: c for c in load("categories.json")}
    toolsets = load("toolsets.json")
    tools = load("tools.json")
    tool_pages = 0
    for ts in toolsets:
        d = os.path.join(HERE, "tools", ts["id"])
        os.makedirs(d, exist_ok=True)
        ts_tools = [t for t in tools if t["toolset"] == ts["id"]]
        open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(
            build_toolset_page(ts, ts_tools, cats[ts["category"]], "../../"))
        for t in ts_tools:
            if t["status"] == "migrated":
                open(os.path.join(d, t["id"] + ".html"), "w", encoding="utf-8").write(
                    build_tool_page(t, ts, cats[ts["category"]], "../../"))
                tool_pages += 1
    for c in cats.values():
        d = os.path.join(HERE, "c", c["id"])
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(
            build_category_page(c, toolsets, "../../"))
    os.makedirs(os.path.join(HERE, "v3"), exist_ok=True)
    open(os.path.join(HERE, "v3", "index.html"), "w", encoding="utf-8").write(build_portal_preview(cats, toolsets))
    print(f"built: {len(toolsets)} toolset pages, {len(cats)} category pages, {tool_pages} tool pages, v3 portal preview")


def check():
    cats, toolsets, tools = load("categories.json"), load("toolsets.json"), load("tools.json")
    print("categories", len(cats), "toolsets", len(toolsets), "tools", len(tools))
    print("migrated", sum(1 for t in tools if t["status"] == "migrated"), "pending", sum(1 for t in tools if t["status"] == "pending"))
    assert len(cats) == 12 and len(toolsets) == 42 and len(tools) == 1087
    print("OK")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--init", action="store_true")
    ap.add_argument("--build", action="store_true")
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()
    if a.init:
        init_registry()
    elif a.build:
        build()
    elif a.check:
        check()
    else:
        ap.print_help()
