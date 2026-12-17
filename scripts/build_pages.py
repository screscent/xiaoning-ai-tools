#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""IA v3 页面生成器（R1 试点）

用法：
  python3 scripts/build_pages.py --init          # 从 42 个容器抽取 registry
  python3 scripts/build_pages.py --build         # 生成 jsonx 试点页 + json 分类页
  python3 scripts/build_pages.py --check         # 校验注册表计数
"""
import argparse, glob, json, os, re, html, hashlib, shutil

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(HERE, "data", "registry")
FORM_SCHEMAS = {}


def js_json(obj):
    """JSON for embedding inside <script>: escape </ and line separators."""
    return (json.dumps(obj, ensure_ascii=False)
            .replace("</", "<\\/")
            .replace("\u2028", "\\u2028")
            .replace("\u2029", "\\u2029"))


def load_forms():
    p = os.path.join(REG, "forms.json")
    if not os.path.exists(p):
        return {}
    try:
        return json.load(open(p, encoding="utf-8")).get("forms", {})
    except Exception:
        return {}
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


def oss_portal_config():
    """OSS 发布状态只读真源；缺失时保持 Phase 5 前的隐藏默认。"""
    path = os.path.join(HERE, "data", "oss", "portal.json")
    defaults = {"release_state": "hidden", "public_nav": False, "public_search": False,
                "indexing": False, "sitemap": False, "llms": False}
    if not os.path.exists(path):
        return defaults
    with open(path, encoding="utf-8") as handle:
        defaults.update(json.load(handle))
    return defaults


def oss_registry_counts():
    """从 OSS 注册表取展示计数；缺失/损坏必须中止，禁止静默生成 0 计数。"""
    paths = {
        "libs": os.path.join(HERE, "data", "oss", "libs.json"),
        "categories": os.path.join(HERE, "data", "oss", "categories.json"),
        "scenarios": os.path.join(HERE, "data", "oss", "scenarios.json"),
    }
    for kind, path in paths.items():
        if not os.path.isfile(path):
            raise RuntimeError(f"OSS registry missing ({kind}): {path}")
    with open(paths["libs"], encoding="utf-8") as handle:
        libs = json.load(handle)
    with open(paths["categories"], encoding="utf-8") as handle:
        cats = json.load(handle)
    with open(paths["scenarios"], encoding="utf-8") as handle:
        scenarios = json.load(handle)
    if not isinstance(libs, list) or not isinstance(cats, list) or not isinstance(scenarios, list):
        raise RuntimeError("OSS registry must be JSON lists")
    if not libs or not cats or not scenarios:
        raise RuntimeError("OSS registry must be non-empty; refusing zero-count portal generation")
    if (len(libs), len(cats), len(scenarios)) != (2454, 16, 81):
        raise RuntimeError(f"OSS registry counts drifted from approved 2454/16/81: {len(libs)}/{len(cats)}/{len(scenarios)}")
    return {"total": len(libs), "built": sum(bool(x.get("built")) for x in libs),
            "l1": len(cats), "l2": len(scenarios)}


def esc(s):
    return html.escape(str(s or ""))


def page_shell(title, desc, rel, body, canonical=""):
    css = rel + "assets/tool-page.css"
    oss_css = rel + "assets/oss.css"
    oss_entry = rel + "assets/oss-portal-entry.js"
    portal_cfg = oss_portal_config()
    oss_config = js_json(portal_cfg)
    def asset_version(name):
        path = os.path.join(HERE, name)
        return hashlib.sha256(open(path, "rb").read()).hexdigest()[:12] if os.path.exists(path) else "0"
    oss_css += "?v=" + asset_version("assets/oss.css")
    oss_entry += "?v=" + asset_version("assets/oss-portal-entry.js")
    tool_current = ' aria-current="page"' if canonical in ("", "index.html", "v3/index.html") or canonical.startswith(("c/", "tools/")) else ""
    search_current = ' aria-current="page"' if canonical == "search.html" else ""
    oss_nav_attr = "" if portal_cfg.get("public_nav") is True else ' data-oss-preview-only="nav" data-oss-preview-link hidden'
    body_class = " search-page" if canonical == "search.html" else ""
    return f"""<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title><meta name="description" content="{esc(desc)}">
<link rel="canonical" href="https://screscent.github.io/xiaoning-ai-tools/{canonical}">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="{rel}assets/xn-ds.css">
<link rel="stylesheet" href="{css}">
<link rel="stylesheet" href="{oss_css}">
<script>window.OSS_PORTAL_CONFIG={oss_config};</script>
<script src="{oss_entry}" defer></script>
</head><body data-xn-ux data-xn-portal{body_class}>
<header class="top"><div class="wrap"><a class="brand" href="{rel}index.html">小凝 AI 工具集</a>
<nav aria-label="主导航"><a href="{rel}index.html#tool-sets"{tool_current}>工具</a><a href="{rel}oss/index.html"{oss_nav_attr}>开源库</a><a href="{rel}search.html"{search_current}>搜索</a></nav></div></header>
<main class="wrap">{body}</main>
<footer class="wrap site-footer">{AUTHOR_HTML}<p class="muted">纯前端本地运行 · 数据不上传 · 免费使用</p></footer>
</body></html>"""


IMG_PARAMS = {
    "jpeg": {"k": "q", "label": "质量（1~100）", "default": "80", "min": 1, "max": 100, "step": 5},
    "quality": {"k": "q", "label": "质量（1~100）", "default": "80", "min": 1, "max": 100, "step": 5},
    "resize": {"k": "w", "label": "目标宽度（px）", "default": "800", "min": 1, "max": 8000},
    "square": {"k": "s", "label": "边长（px，留空取短边）", "default": "", "min": 1, "max": 8000},
    "radius": {"k": "r", "label": "圆角半径（px）", "default": "12", "min": 0, "max": 1000},
    "name": {"k": "p", "label": "文件名前缀", "default": "image"},
}

# 图片页逐轮升级的工作区档案（未登记的页保持旧版，单轮只加一页）
IMG_WORKSPACES = {
    "info": {"model": "W-04", "relation": "R3", "layout": "image-info", "result": "rv09",
             "hint": "选择图片后运行，查看尺寸、宽高比、原图体积、JPEG 0.8 估算与总像素。"},
    "jpeg": {"model": "W-05", "relation": "R4", "layout": "image-jpeg", "result": "rv09",
             "hint": "选择图片并设定质量（1–100）后运行，预览压缩结果、估算体积并下载 JPEG。"},
    "png": {"model": "W-05", "relation": "R4", "layout": "image-png", "result": "rv09",
            "hint": "选择图片后运行，无损重编码为 PNG，预览结果、估算体积并下载。"},
    "webp": {"model": "W-05", "relation": "R4", "layout": "image-webp", "result": "rv09",
             "hint": "选择图片后运行，以 0.9 质量转换为 WebP，预览结果、估算体积并下载。"},
    "thumb": {"model": "W-05", "relation": "R4", "layout": "image-thumb", "result": "rv09",
              "hint": "选择图片后运行，最长边压到 1280px（不放大），预览结果、估算体积并下载 JPEG。"},
    "resize": {"model": "W-05", "relation": "R4", "layout": "image-resize", "result": "rv09", "paramLabel": "目标宽度",
               "hint": "选择图片并设定目标宽度（1–8000）后运行，高度等比缩放，预览结果、估算体积并下载。"},
    "quality": {"model": "W-05", "relation": "R4", "layout": "image-quality", "result": "rv09",
                "hint": "选择图片并设定质量（1–100）后运行，预览 JPEG 结果、估算体积并下载。"},
    "square": {"model": "W-05", "relation": "R4", "layout": "image-square", "result": "rv09", "paramLabel": "边长", "paramFallback": "短边",
               "hint": "选择图片并设定边长（留空取短边）后运行，居中裁剪为方形，预览结果并下载。"},
    "fmt": {"model": "W-05", "relation": "R4", "layout": "image-fmt", "result": "rv09",
            "hint": "选择图片后运行，读取格式（MIME）与原始体积（KB/字节）。"},
    "dim": {"model": "W-05", "relation": "R4", "layout": "image-dim", "result": "rv09",
            "hint": "选择图片后运行，读取尺寸（宽×高）、总像素与百万像素。"},
    "dpi": {"model": "W-05", "relation": "R4", "layout": "image-dpi", "result": "rv09",
            "hint": "选择图片后运行，按 72/150/300 DPI 换算可打印物理尺寸（厘米）。"},
    "ratio": {"model": "W-05", "relation": "R4", "layout": "image-ratio", "result": "rv09",
              "hint": "选择图片后运行，约分宽高比并匹配最接近的常用比例。"},
    "bytes": {"model": "W-05", "relation": "R4", "layout": "image-bytes", "result": "rv09",
              "hint": "选择图片后运行，读取原始字节与 KB/MB 体积明细。"},
    "name": {"model": "W-05", "relation": "R4", "layout": "image-name", "result": "rv09", "paramLabel": "前缀", "list": True,
             "hint": "选择图片并设定文件名前缀后运行，预览 01/02/03 序号命名。"},
    "gray": {"model": "W-05", "relation": "R4", "layout": "image-gray", "result": "rv09",
             "hint": "选择图片后运行，按亮度加权转为灰度，预览结果、估算体积并下载 JPEG。"},
    "radius": {"model": "W-05", "relation": "R4", "layout": "image-radius", "result": "rv09", "paramLabel": "圆角半径",
               "hint": "选择图片并设定圆角半径（默认 12px）后运行，预览结果、估算体积并下载 PNG。"},
}


def build_tool_form_body(crumb, tool, toolset, cat, rel, form, rel_html, schema_key=None):
    cfg = dict(form)
    cfg.pop("toolset", None)
    cfg["key"] = tool["id"]
    form_marker = schema_key or tool["id"]
    kicker = f"{cat['name']} · {toolset['name']}"
    submit = form.get("submitLabel") or "运行"
    copy_label = form.get("copyLabel") or "复制结果"
    hint = form.get("hint") or "填写参数后点击运行。"
    empty = form.get("empty") or "填写参数后点击运行查看结果"
    example = form.get("example") or ""
    shape = form.get("shape") or ""
    result_cfg = form.get("result") or {}
    result_view = form.get("resultView") or (result_cfg.get("view") or "")
    result_title = result_cfg.get("title") or "亮度结果"
    result_tag = result_cfg.get("tag") or "阈值 0.179"
    layout = form.get("layout") or "stack"
    shape_attr = f' data-shape="{esc(shape)}"' if shape else ""
    rv_attr = f' data-result-view="{esc(result_view)}"' if result_view else ""
    hero = f"""
<section class="tool-hero">
  <div class="tool-kicker">{esc(kicker)}</div>
  <h1>{esc(tool['name'])}</h1>
  <p class="lead">{esc(tool['desc'])}</p>
  <div class="tool-badges"><span class="tool-badge">本地计算</span><span class="tool-badge">数据不上传</span><span class="tool-badge">免费</span></div>
  <p class="author-line">人类作者：月牙寂（龚浩华） · Agent 作者：月绡凝（小凝）</p>
</section>""".strip("\n")
    form_panel = f"""
<section class="panel tool-form-panel" data-form="{esc(form_marker)}"{shape_attr}>
  <div class="panel-head"><div><h2>输入参数</h2><p class="panel-sub">{esc(hint)}</p></div><span class="panel-tag">表单模式</span></div>
  <div id="toolFormFields" class="form-grid"></div>
  <div class="compose-preview">将按 <code id="composePreview">…</code> 计算</div>
  <div class="preset-row"><span class="preset-label">常用预设</span><div class="preset-chips" id="presets"></div></div>
  <div class="actions form-actions">
    <button id="formRun" class="primary" type="button">{esc(submit)}</button>
    <button id="formReset" class="ghost" type="button">重置</button>
    <button id="formCopy" class="ghost" type="button">复制结果</button>
    <span id="formMsg" class="msg" aria-live="polite"></span>
  </div>
</section>""".strip("\n")
    result_panel = f"""
<section class="panel result-panel"{rv_attr}>
  <div class="panel-head"><h2>换算结果</h2><span id="resultState" class="panel-tag">等待输入</span></div>
  <div id="resultCard" class="result-card is-empty" aria-live="polite"><p class="result-empty">{esc(empty)}</p></div>
</section>""".strip("\n")
    ws = form.get("workspace") or {}
    if ws:
        model = ws.get("model") or ""
        relation = ws.get("relation") or ""
        ws_attr = f' data-workspace="{esc(model)}"' if model else ""
        rel_attr = f' data-relation="{esc(relation)}"' if relation else ""
        layout = ws.get("layout") or ""
        layout_attr = f' data-layout="{esc(layout)}"' if layout == "fileurl-pair" else ""
        card_rv = f' data-result-view="{esc(result_view)}"' if result_view else ""
        if ws.get("layout") in ("stack-separated", "invert-split"):
            work = f"""
<section class="tool-workspace ws-separated" data-form="{esc(form_marker)}"{shape_attr}{ws_attr}{rel_attr}>
  <section class="panel tool-form-panel">
    <div class="panel-head"><div><h2>输入参数</h2><p class="panel-sub">{esc(hint)}</p></div><span id="resultState" class="panel-tag">等待输入</span></div>
    <div id="toolFormFields" class="form-grid"></div>
    <div class="compose-preview">将按 <code id="composePreview">…</code> 计算</div>
    <div class="preset-row"><span class="preset-label">常用预设</span><div class="preset-chips" id="presets"></div></div>
    <div class="actions form-actions">
      <button id="formRun" class="primary" type="button">{esc(submit)}</button>
      <button id="formReset" class="ghost" type="button">重置</button>
      <button id="formCopy" class="ghost" type="button">复制结果</button>
      <span id="formMsg" class="msg" aria-live="polite"></span>
    </div>
  </section>
  <section class="panel result-panel"{rv_attr}>
    <div class="panel-head"><h2>{esc(result_title)}</h2><span class="panel-tag">{esc(result_tag)}</span></div>
    <div id="resultCard" class="result-card is-empty"{card_rv} aria-live="polite"><p class="result-empty">{esc(empty)}</p></div>
  </section>
</section>""".strip("\n")
        elif ws.get("layout") == "merge-live":
            work = f"""
<section class="panel tool-workspace ws-merge" data-form="{esc(form_marker)}"{shape_attr}{ws_attr}{rel_attr}>
  <div class="panel-head"><div><h2>输入参数</h2><p class="panel-sub">{esc(hint)}</p></div><span id="resultState" class="panel-tag">等待输入</span></div>
  <div class="ws-merge-grid">
    <div class="ws-merge-controls">
      <div id="toolFormFields" class="form-grid"></div>
      <div class="compose-preview">将按 <code id="composePreview">…</code> 计算</div>
      <div class="preset-row"><span class="preset-label">常用预设</span><div class="preset-chips" id="presets"></div></div>
      <div class="actions form-actions">
        <button id="formRun" class="primary" type="button">{esc(submit)}</button>
        <button id="formReset" class="ghost" type="button">重置</button>
        <button id="formCopy" class="ghost" type="button">复制结果</button>
        <span id="formMsg" class="msg" aria-live="polite"></span>
      </div>
    </div>
    <div class="ws-merge-stage">
      <div id="resultCard" class="result-card is-empty ws-hero"{card_rv} aria-live="polite"><p class="result-empty">{esc(empty)}</p></div>
    </div>
  </div>
</section>""".strip("\n")
        elif ws.get("layout") == "fileurl-pair":
            work = f"""
<section class="panel tool-workspace" data-form="{esc(form_marker)}"{layout_attr}{shape_attr}{ws_attr}{rel_attr}>
  <div class="panel-head"><div><h2>输入参数</h2><p class="panel-sub">{esc(hint)}</p></div><span id="resultState" class="panel-tag">等待输入</span></div>
  <div class="fileurl-controls">
    <div id="toolFormFields" class="form-grid"></div>
    <div class="compose-preview">将按 <code id="composePreview">…</code> 计算</div>
    <div class="preset-row"><span class="preset-label">常用预设</span><div class="preset-chips" id="presets"></div></div>
    <div class="actions form-actions">
      <button id="formRun" class="primary" type="button">{esc(submit)}</button>
      <button id="formReset" class="ghost" type="button">重置</button>
      <button id="formCopy" class="ghost" type="button">{esc(copy_label)}</button>
      <span id="formMsg" class="msg" aria-live="polite"></span>
    </div>
  </div>
  <div id="resultCard" class="result-card is-empty"{card_rv} aria-live="polite"><p class="result-empty">{esc(empty)}</p></div>
</section>""".strip("\n")
        elif ws.get("layout") in ("inline-strip", "decision-card", "channel-bars", "tone-band", "gradient-fill", "shadow-preview", "mix-fuse", "harmony-strip", "gray-pair", "slider-hex", "short-pair", "kelvin-hero", "var-band", "hsl-gauge", "lighten-pair", "alpha-stage", "darken-scale", "rgb-triple", "bits-inline", "bitrev-mirror", "field-window", "bit-flip-pair", "extract-chip", "diff-rows", "diff-stats", "sim-gauge", "patch-view", "first-locate", "norm-verdict", "word-tokens", "set-ledger", "side-rows", "distance-hero", "html-source", "lcs-line-ledger", "common-order-list", "blank-verdict", "char-splice", "utf8-byte-rows", "multiset-ledger", "match-ledger", "lcs-sequence", "jaccard-gauge", "cosine-vector", "hamming-positions", "damerau-hero", "json-path-ledger", "number-row-ledger", "url-param-ledger", "env-key-ledger", "http-header-ledger", "exact-line-ledger", "base64-hero", "base64-decoded-text", "urlencode-hero", "url-decoded-plain", "hex-byte-stream", "b64-size-gauge", "hex-pretty-rows", "auto-decode-result", "base32-hero", "base32-decoded-text", "base58-token", "base58-decoded-text", "rot13-text", "caesar-shift-text", "unicode-escape-stream", "unicode-decoded-text", "bom-text", "newline-text", "surrogate-ledger", "csv-field-rows", "zerowidth-ledger", "homoglyph-ledger", "urlsafe-ledger", "regexesc-result", "roundtrip-seal", "charset-profile", "trim-lines-result", "remove-blank-lines", "blank-lines-to-one", "squeeze-spaces", "quote-rows", "unquote-rows", "line-numbers", "subst-result", "wrap-rows", "unique-lines", "sort-lines", "case-text", "width-text", "byte-stats", "punct-text", "denumber-rows", "strip-marks", "ini-json", "cipher-mix", "space-normalize", "punct-cn", "punct-en", "url-structure", "query-rows", "query-built", "join-result", "clean-url", "bulk-url-codec", "qs-json", "norm-url", "host-count", "md-links", "segment-list", "found-links", "url-compare", "base-parts", "resolved-url", "sorted-query", "removed-params", "query-set-merge", "slug-text", "extension-card", "url-list", "masked-url", "check-verdict", "decoded-form", "path-parts", "rename-preview", "slash-pair", "size-conversion", "join-rows", "glob-hits", "ext-hits", "tree-lines", "extstat-bars", "rel-strip", "relcalc-rows", "renum-preview", "sanitize-rows", "natsort-rows", "prefix-rows", "pathcheck-issues", "dir-list", "extswap-rows", "depth-facts", "csv-path-rows", "sizesum-total", "dup-groups", "fileurl-pair", "path-quote-rows", "path-level-bars", "bcd-pair", "batch-table", "radix-cards", "conv-pipe", "cp-tiles", "crc-badge", "datasize-grid", "endian-bytes", "expr-equation", "float-segments", "f16-word", "gray-bitpair", "hex-byte-track", "hexdump-grid", "ipv6-octets", "leb128-chain", "mask-bitwall", "ops-bitlanes", "parity-checkbits", "signext-fill", "twos-complement-wall", "xor-keycycle", "zigzag-map", "clz-zerorange", "chmod-matrix", "bitset-chips", "rotate-orbit", "popcount-positions", "hash-crc-seal", "hash-batch-rows", "adler-split", "hash-all-ledger", "crc16-frame", "arc-register", "ccitt-params", "xmodem-init0", "djb2-badge", "sdbm-badge", "fnv-dual", "javahash-sign", "murmur3-mix", "xxhash32-block", "gitblob-seal", "md4-seal", "md5-seal", "sha1-seal", "sha256-seal", "sha512-seal", "sha384-seal", "sum8-fold", "xor8-fold", "format-strip", "verify-verdict", "hmac-sign", "hmac-md5-sign", "hmac-sha1-sign", "hmac-sha512-sign", "pbkdf2-derive", "uuid-name-card", "uuid-v5-card", "crc32-seal", "crc32c-seal", "bac-gauge", "bmi-scale", "bmr-burn-card", "bp-band", "bpavg-summary", "burn-meter", "bodyfat-gauge", "glucose-dial", "hrr-zones", "hrzone-ladder", "ideal-weight-band", "macro-stack", "orm-range", "pace-predict", "pregain-band", "protein-daily", "sitting-break", "sodium-cap", "steps-route", "water-cylinder", "water-timeline", "whtr-band", "sleep-debt-bars", "sleep-need-rail", "tdee-triptych"):
            work = f"""
<section class="panel tool-workspace" data-form="{esc(form_marker)}"{layout_attr}{shape_attr}{ws_attr}{rel_attr}>
  <div class="panel-head"><div><h2>输入参数</h2><p class="panel-sub">{esc(hint)}</p></div><span id="resultState" class="panel-tag">等待输入</span></div>
  <div id="toolFormFields" class="form-grid"></div>
  <div class="compose-preview">将按 <code id="composePreview">…</code> 计算</div>
  <div class="preset-row"><span class="preset-label">常用预设</span><div class="preset-chips" id="presets"></div></div>
  <div class="actions form-actions">
    <button id="formRun" class="primary" type="button">{esc(submit)}</button>
    <button id="formReset" class="ghost" type="button">重置</button>
    <button id="formCopy" class="ghost" type="button">{esc(copy_label)}</button>
    <span id="formMsg" class="msg" aria-live="polite"></span>
  </div>
  <div id="resultCard" class="result-card is-empty ws-inline"{card_rv} aria-live="polite"><p class="result-empty">{esc(empty)}</p></div>
</section>""".strip("\n")
        else:
            work = f"""
<section class="panel tool-workspace" data-form="{esc(form_marker)}"{shape_attr}{ws_attr}{rel_attr}>
  <div class="ws-grid">
    <div class="ws-preview">
      <div id="resultCard" class="result-card is-empty"{card_rv} aria-live="polite"><p class="result-empty">{esc(empty)}</p></div>
    </div>
    <div class="ws-controls">
      <div class="panel-head"><div><h2>输入参数</h2><p class="panel-sub">{esc(hint)}</p></div><span id="resultState" class="panel-tag">等待输入</span></div>
      <div id="toolFormFields" class="form-grid"></div>
      <div class="compose-preview">将按 <code id="composePreview">…</code> 计算</div>
      <div class="preset-row"><span class="preset-label">常用预设</span><div class="preset-chips" id="presets"></div></div>
      <div class="actions form-actions">
        <button id="formRun" class="primary" type="button">{esc(submit)}</button>
        <button id="formReset" class="ghost" type="button">重置</button>
        <button id="formCopy" class="ghost" type="button">复制结果</button>
        <span id="formMsg" class="msg" aria-live="polite"></span>
      </div>
    </div>
  </div>
</section>""".strip("\n")
    elif layout == "split":
        work = f'<div class="tool-work tool-work-split">\n{form_panel}\n{result_panel}\n</div>'
    else:
        work = form_panel + "\n" + result_panel
    return crumb + "\n" + hero + "\n" + work + f"""
<section class="panel"><h2>相关工具</h2><div class="chips">{rel_html or '<span class="muted">暂无</span>'}</div></section>
<details class="advanced-input">
  <summary>高级：直接输入原始参数</summary>
  <p class="muted">格式：{esc(example)}。适合批量或脚本化输入。</p>
  <textarea id="in" spellcheck="false"></textarea>
  <div class="actions"><button id="run" class="primary" type="button">运行原始输入</button><button id="copy" type="button">复制</button><span id="msg" class="msg"></span></div>
  <pre id="out"></pre>
</details>
<script>window.TOOL_PAGE={json.dumps({'key': tool['id']}, ensure_ascii=False)};</script>
<script>window.TOOL_FORM={js_json(cfg)};</script>
<script src="{rel}assets/toolsets/{toolset['id']}.js"></script>
<script src="{rel}assets/tool-runtime.js"></script>
<script src="{rel}assets/tool-form.js"></script>
<script>XN_TOOL_FORM.init(window.TOOL_FORM);</script>
"""


def build_tool_page(tool, toolset, cat, rel):
    related = [t for t in load("tools.json") if t["toolset"] == toolset["id"] and t["id"] != tool["id"]][:4]
    rel_html = "".join(f'<a class="chip" href="{rel}tools/{toolset["id"]}/{t["id"]}.html">{esc(t["name"])}</a>' for t in related if t["status"] == "migrated")
    ts_crumb_name = toolset.get("crumb_name") or toolset["name"]
    crumb = f'\n<div class="crumb"><a href="{rel}index.html">首页</a> / <a href="{rel}c/{cat["id"]}/index.html">{esc(cat["name"])}</a> / <a href="{rel}tools/{toolset["id"]}/index.html">{esc(ts_crumb_name)}</a> / {esc(tool["name"])}</div>\n'
    head = f"<h1>{esc(tool['name'])}</h1><p class=\"lead\">{esc(tool['desc'])}</p>\n<p class=\"author-line\">人类作者：月牙寂（龚浩华） · Agent 作者：月绡凝（小凝）</p>\n"
    ns_key = toolset["id"] + "::" + tool["id"]
    schema_key = ns_key if ns_key in FORM_SCHEMAS else tool["id"]
    form = FORM_SCHEMAS.get(schema_key)
    if form and form.get("toolset") and form["toolset"] != tool.get("toolset"):
        form = None
    if form:
        body = build_tool_form_body(crumb, tool, toolset, cat, rel, form, rel_html, schema_key)
        return page_shell(tool["name"] + " · 小凝 AI 工具集", tool["desc"], rel, body, f"tools/{toolset['id']}/{tool['id']}.html")
    if tool.get("runtime") == "image":
        cfg = IMG_PARAMS.get(tool["id"], {})
        ws = IMG_WORKSPACES.get(tool["id"])
        ws_attr = (f' data-image-tool="{tool["id"]}" data-workspace="{ws["model"]}" data-relation="{ws["relation"]}"'
                   if ws else "")
        ws_hint = f'<p class="panel-sub">{esc(ws["hint"])}</p>' if ws else ''
        init_cfg = {"key": tool["id"], "params": cfg}
        if ws:
            init_cfg["workspace"] = ws
        body = crumb + head + f"""
<section class="panel"{ws_attr}>
  {ws_hint}<label>选择图片（可多选；单张 ≤10MB，数据仅在本机处理）</label>
  <div class="actions"><button id="pick" class="primary" type="button">选择图片</button><input type="file" id="file" accept="image/*" multiple hidden><span id="fname" class="msg"></span></div>
  <div id="imgParams" class="img-params"></div>
  <div class="actions"><button id="run" class="primary" type="button">运行</button><span id="msg" class="msg"></span></div>
  <div id="results" class="img-results"></div>
</section>
<section class="panel"><h2>相关工具</h2><div class="chips">{rel_html or '<span class="muted">暂无</span>'}</div></section>
<script src="{rel}assets/toolsets/imageproc.js"></script>
<script src="{rel}assets/image-runtime.js"></script>
<script>XN_IMAGE_TOOL.init({json.dumps(init_cfg, ensure_ascii=False)});</script>
"""
        return page_shell(tool["name"] + " · 小凝 AI 工具集", tool["desc"], rel, body, f"tools/{toolset['id']}/{tool['id']}.html")
    body = crumb + head + f"""
<section class="panel">
  <label for="in">输入</label>
  <textarea id="in" spellcheck="false" placeholder="粘贴内容后点击运行；多参数工具按说明用逗号或首行传入"></textarea>
  <div class="actions"><button id="run" class="primary">运行</button><button id="copy">复制结果</button><span id="msg" class="msg"></span></div>
  <label for="out">结果</label><pre id="out"></pre>
</section>
<section class="panel"><h2>相关工具</h2><div class="chips">{rel_html or '<span class="muted">暂无</span>'}</div></section>
<script>window.TOOL_PAGE={json.dumps({'key': tool['id']}, ensure_ascii=False)};</script>
<script src="{rel}assets/toolsets/{toolset['id']}.js"></script>
<script src="{rel}assets/tool-runtime.js"></script>
"""
    return page_shell(tool["name"] + " · 小凝 AI 工具集", tool["desc"], rel, body, f"tools/{toolset['id']}/{tool['id']}.html")


def build_toolset_page(ts, tools, cat, rel):
    cards = []
    for t in tools:
        href = f"{rel}tools/{ts['id']}/{t['id']}.html" if t["status"] == "migrated" else f"{rel}{ts['legacy']}#/{t['id']}"
        badge = "新页" if t["status"] == "migrated" else "旧版"
        cards.append(f'<a class="card" href="{href}"><span class="badge {t["status"]}">{badge}</span><h3>{esc(t["name"])}</h3><p>{esc(t["desc"])}</p><span class="more">打开 →</span></a>')
    body = f"""
<div class="crumb"><a href="{rel}index.html">首页</a> / <a href="{rel}c/{cat['id']}/index.html">{esc(cat['name'])}</a> / {esc(ts.get('crumb_name') or ts['name'])}</div>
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


def build_portal_page(cats, toolsets, rel, canonical, title, lead):
    seo_description = lead
    counts = {cid: sum(ts["count"] for ts in toolsets if ts["category"] == cid) for cid in cats}
    tool_total = sum(counts.values())
    oss = oss_registry_counts()
    portal_cfg = oss_portal_config()
    public_nav = portal_cfg.get("public_nav") is True
    if canonical == "index.html":
        if public_nav:
            lead = (f'在线工具、Go 开源库说明书与博客：先用工具解决问题，再为项目选对库。'
                    f'<span class="portal-count">{len(cats)} 个在线工具分类 · {tool_total:,} 个在线工具'
                    f' · {oss["total"]:,} 个开源库条目 · {oss["built"]} 篇已完成说明书</span>')
        else:
            lead = (f'在线工具与 Go 开源库说明书：先用工具解决问题，再为项目选对库。'
                    f'<span class="portal-count">{len(cats)} 个工具分类 · {tool_total:,} 个在线工具'
                    f'<span data-oss-preview-only="count" hidden> · {oss["total"]:,} 个开源库条目</span></span>')
    cards = "".join(
        f'<a class="card" href="{rel}c/{c["id"]}/index.html"><h3>{esc(c["name"])}</h3><p>{esc(c["desc"])}</p><span class="more">{counts[c["id"]]} 个工具 →</span></a>'
        for c in cats.values())
    preview_field = '' if public_nav else '<input type="hidden" name="oss_preview" value="1" data-oss-preview-only="field" disabled hidden>'
    placeholder = '搜索工具或开源库，如 JSON、发票、Modbus' if public_nav else '搜索在线工具，如 JSON、编码、单位'
    oss_section_attr = '' if public_nav else ' data-oss-preview-only="card" hidden'
    oss_link_attr = '' if public_nav else ' data-oss-preview-link'
    body = f"""
<div class="hero portal-hero"><h1>小凝 AI 工具集</h1><p class="lead">{lead}</p>
<form class="search portal-search" action="{rel}search.html" method="get">{preview_field}<input name="q" minlength="1" autocomplete="off" aria-label="搜索在线工具与开源库" data-portal-search-input data-placeholder-tools="搜索在线工具，如 JSON、编码、单位" data-placeholder-all="搜索工具或开源库，如 JSON、发票、Modbus" placeholder="{placeholder}"><button class="primary" type="submit">搜索</button></form></div>
<section class="group" id="tool-sets">
<div class="portal-section-head"><h2>在线免费工具</h2><p class="oss-muted">{len(cats)} 个分类 · {len(toolsets)} 个工具集 · {tool_total:,} 个纯前端工具，本地运行、不上传数据。</p></div>
<div class="grid">{cards}</div>
</section>
<section class="group oss-portal-section" id="oss-portal"{oss_section_attr}>
<div class="portal-section-head"><h2>开源代码工具</h2><p class="oss-muted">{oss['total']:,} 个 Go 开源库的安装、证据、边界与许可说明；已完成 {oss['built']} 篇说明书，其余为目录条目。</p></div>
<a class="card oss-portal-entry-card" href="{rel}oss/index.html"{oss_link_attr}>
<span class="oss-portal-entry-main"><h3>开源代码工具库</h3><p>Go 库的安装、证据、边界与许可说明，先判断是否适合，再打开仓库。</p></span>
<span class="oss-portal-entry-side"><span class="oss-portal-entry-status"><span>{oss['total']:,} 个库条目 · {oss['l1']} 分类</span><span>{oss['l2']} 个场景 · {oss['built']} 篇说明书已完成</span></span><span class="oss-portal-entry-cta">进入开源库 →</span></span>
</a></section>
<section class="group portal-blog" id="blog">
<div class="portal-section-head"><h2>博客</h2><p class="oss-muted">工具更新、工程实践与生活记录。</p></div>
<div class="card"><h3>月牙寂的博客</h3><p>工具更新、工程实践与生活记录。</p><a class="more" href="{rel}blog/">进入博客 →</a></div>
</section>
"""
    return page_shell(title, seo_description, rel, body, canonical)


def build_portal_preview(cats, toolsets):
    return build_portal_page(cats, toolsets, "../", "v3/index.html", "小凝 AI 工具集 · 新版门户预览",
                             "免费、纯前端、本地运行：12 个分类 / 42 个工具集 / 1087 个工具。")


def build_search_index(tools, toolsets):
    ts = {t["id"]: t for t in toolsets}
    items = []
    for t in tools:
        info = ts[t["toolset"]]
        url = (f"tools/{t['toolset']}/{t['id']}.html" if t["status"] == "migrated"
               else f"{info['legacy']}#/{t['id']}")
        items.append({"k": t["id"], "n": t["name"], "d": t.get("desc", ""), "t": t["toolset"],
                      "tn": info["name"], "c": info["category"], "u": url})
    os.makedirs(os.path.join(HERE, "assets"), exist_ok=True)
    with open(os.path.join(HERE, "assets", "search-index.js"), "w", encoding="utf-8") as f:
        f.write("window.SEARCH_INDEX=" + json.dumps(items, ensure_ascii=False) + ";\n")
    return len(items)


def oss_asset_version(filename):
    path = os.path.join(HERE, "assets", filename)
    if not os.path.exists(path):
        return "0"
    return hashlib.sha256(open(path, "rb").read()).hexdigest()[:12]


def build_search_page(cats):
    chips = '<button class="chip active" data-c="all">全部工具</button>' + "".join(
        f'<button class="chip" data-c="{c["id"]}">{esc(c["name"])}</button>' for c in cats.values())
    config = oss_portal_config()
    body = f"""
<div class="hero portal-hero"><h1 id="search-title">搜索在线工具</h1><p class="lead" id="search-lead">1,087 个在线工具与 2,454 个开源库条目，按名称、说明、工具集、分类或场景搜索。</p></div>
<form class="search portal-search" id="search-form" role="search"><input id="q" autocomplete="off" placeholder="搜索工具或开源库，如 JSON、发票、Modbus" aria-label="搜索关键词" aria-controls="list"><button class="primary" type="submit">搜索</button></form>
<p id="cnt" class="muted" aria-live="polite"></p>
<div class="filters" id="scope-filters" role="group" aria-label="搜索范围" hidden>
 <button class="chip" type="button" data-scope="all" aria-pressed="false">全部</button><button class="chip" type="button" data-scope="tool" aria-pressed="false">在线工具</button><button class="chip" type="button" data-scope="oss" aria-pressed="false">开源库</button>
</div>
<div class="filters" id="filters">{chips}</div>
<section class="result-list" id="list"></section>
<div class="panel" id="oss-empty" hidden><h2 id="empty-title">没有匹配的结果</h2><p id="empty-copy">试试更短的关键词或清空筛选；也可以按分类继续浏览。</p><a class="more" id="empty-link" href="oss/index.html">浏览开源库分类 →</a></div>
<script>window.OSS_SEARCH_CONFIG={js_json(config)};</script>
<script src="assets/search-core.js?v={oss_asset_version('search-core.js')}"></script>
<script src="assets/search-index.js?v={oss_asset_version('search-index.js')}"></script>
<script src="assets/search-index-oss.js?v={oss_asset_version('search-index-oss.js')}"></script>
<script>
const toolIdx=(window.SEARCH_INDEX||[]).map(x=>({{...x,type:'tool'}}));
const ossIdx=(window.OSS_SEARCH_INDEX||[]).map(x=>({{...x,type:'oss',n:x.name||'',k:[x.id,x.module].filter(Boolean).join(' '),d:x.desc||'',tn:x.type==='lib'?(x.built?'开源库说明书':'开源库目录条目'):x.type==='category'?'开源库分类':'开源库场景',c:'',u:'oss/'+x.url}}));
const params=new URLSearchParams(location.search);
const preview=params.get('oss_preview')==='1';
const ossEnabled=window.OSS_SEARCH_CONFIG.public_search||preview||params.get('scope')==='oss';
let scope=['all','tool','oss'].includes(params.get('scope'))?params.get('scope'):'all';
if(!ossEnabled) scope='tool';
let cat='all';const q=document.getElementById('q'),list=document.getElementById('list'),cnt=document.getElementById('cnt');
const filters=document.getElementById('filters'),scopeFilters=document.getElementById('scope-filters'),empty=document.getElementById('oss-empty');
if(ossEnabled) scopeFilters.hidden=false;
function esc(s){{return String(s||'').replace(/[&<>]/g,c=>({{'&':'&amp;','<':'&lt;','>':'&gt;'}}[c]))}}
function render(){{
 const kw=q.value.trim().toLowerCase();
 const tools=scope==='oss'?[]:toolIdx.filter(x=>cat==='all'||x.c===cat);
 const oss=(scope==='tool'||!ossEnabled)?[]:ossIdx;
 const rows=[...window.XN_SEARCH.rank(tools,kw),...window.XN_SEARCH.rank(oss,kw)];
 cnt.textContent=rows.length+' 个结果';
 const resultHref=u=>{{if(!preview)return u;const [path,h='']=String(u).split('#');const sep=path.includes('?')?'&':'?';return path+sep+'oss_preview=1'+(h?'#'+h:'')}};
 list.innerHTML=rows.slice(0,120).map(x=>`<a class="result" href="${{esc(resultHref(x.u))}}"><strong>${{esc(x.n)}}</strong><span>${{esc(x.d)}}</span><em>${{esc(x.tn)}}</em></a>`).join('');
 empty.hidden=rows.length!==0;
 const emptyIsOss=scope==='oss', emptyIsAll=scope==='all';
 document.getElementById('empty-title').textContent=emptyIsOss?'没有匹配的开源库':emptyIsAll?'没有匹配的结果':'没有匹配的工具';
 document.getElementById('empty-copy').textContent=emptyIsOss?'试试更短的关键词，或按 16 个技术分类继续浏览全部库；未建详情的条目可定位到分类库卡并前往上游仓库。':emptyIsAll?'试试更短的名称、模块或分类关键词，也可以分别检查在线工具与开源库分类。':'试试更短的名称、工具集或分类关键词，也可以清空分类筛选后重试。';
 document.getElementById('empty-link').textContent=emptyIsOss?'浏览开源库分类 →':emptyIsAll?'浏览在线工具分类 →':'浏览全部工具分类 →';
 const emptyHref=emptyIsOss?'oss/index.html':'index.html#tool-sets';
 document.getElementById('empty-link').setAttribute('href',preview?resultHref(emptyHref):emptyHref);
 filters.hidden=scope==='oss';
 document.getElementById('search-title').textContent=scope==='oss'?'搜索开源库':scope==='tool'?'搜索工具':'搜索工具与开源库';
 document.getElementById('search-lead').textContent=scope==='oss'?'按库名、模块、分类或场景查找；已建说明书可直接打开，未建库可从分类进入上游仓库。':'1,087 个在线工具与 2,454 个开源库条目；已建说明书可直接打开，未建条目可从分类进入上游仓库。';
 [...scopeFilters.querySelectorAll('[data-scope]')].forEach(x=>{{const on=x.dataset.scope===scope;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on));}});
}}
q.addEventListener('input',render);
document.getElementById('search-form').addEventListener('submit',e=>{{e.preventDefault();render();}});
filters.addEventListener('click',e=>{{const b=e.target.closest('.chip');if(!b)return;cat=b.dataset.c;[...filters.querySelectorAll('.chip')].forEach(x=>x.classList.toggle('active',x===b));b.setAttribute('aria-pressed',String(x===b));render();}});
scopeFilters.addEventListener('click',e=>{{const b=e.target.closest('[data-scope]');if(!b)return;scope=b.dataset.scope;const next=new URLSearchParams(location.search);if(scope==='all')next.delete('scope');else next.set('scope',scope);history.replaceState(null,'',location.pathname+(next.toString()?'?'+next.toString():''));render();}});
const init=params.get('q');if(init)q.value=init;
if(!ossEnabled) scope='tool';
[...filters.querySelectorAll('.chip')].forEach(x=>x.setAttribute('aria-pressed',String(x.classList.contains('active'))));
const portalInput=document.querySelector('[data-portal-search-input]');
if(portalInput){{const syncPlaceholder=()=>{{portalInput.placeholder=preview||window.OSS_PORTAL_CONFIG.public_nav?portalInput.dataset.placeholderAll:portalInput.dataset.placeholderTools}};syncPlaceholder();}}
render();
</script>
"""
    return page_shell("搜索工具与开源库 · 小凝 AI 工具集", "搜索免费在线工具与 Go 开源库说明书", "", body, "search.html")


SITE_BASE = "https://screscent.github.io/xiaoning-ai-tools/"


def build_sitemap(cats, toolsets, tools):
    urls = [("", "1.0"), ("search.html", "0.7"), ("blog/", "0.6"), ("ai/", "0.4")]
    urls += [(f"c/{c['id']}/", "0.8") for c in cats.values()]
    urls += [(f"tools/{ts['id']}/", "0.8") for ts in toolsets]
    urls += [(f"tools/{t['toolset']}/{t['id']}.html", "0.6") for t in tools if t["status"] == "migrated"]
    body = "".join(
        f'<url><loc>{SITE_BASE}{u}</loc><changefreq>weekly</changefreq><priority>{p}</priority></url>'
        for u, p in urls)
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + body + '</urlset>\n')
    open(os.path.join(HERE, "sitemap.xml"), "w", encoding="utf-8").write(xml)
    return len(urls)


def build_llms(cats, toolsets, tools):
    migrated = sum(1 for t in tools if t["status"] == "migrated")
    pending = len(tools) - migrated
    progress = f"全部 {migrated} 个已独立成页" if pending == 0 else f"{migrated} 个已独立成页，{pending} 个图像工具待 IA-R7"
    lines = ["# 小凝 AI 工具集", "",
             f"> 免费、纯前端、本地运行的在线工具库：{len(cats)} 个分类 / {len(toolsets)} 个工具集 / {len(tools)} 个工具"
             f"（{progress}）。",
             "> 数据全部在浏览器本地处理，不上传服务器。",
             "> 人类作者：月牙寂（龚浩华）｜Agent 作者：月绡凝（小凝）", "",
             f"> 入口：{SITE_BASE} ｜ 搜索：{SITE_BASE}search.html ｜ 博客：{SITE_BASE}blog/", "",
             "## 分类"]
    counts = {cid: sum(ts["count"] for ts in toolsets if ts["category"] == cid) for cid in cats}
    for c in cats.values():
        lines.append(f"- [{c['name']}]({SITE_BASE}c/{c['id']}/)：{c['desc']}（{counts[c['id']]} 个工具）")
    lines += ["", "## 工具集"]
    for ts in toolsets:
        lines.append(f"- [{ts['name']}]({SITE_BASE}tools/{ts['id']}/)：{ts['count']} 个工具")
    lines += ["", f"## 工具（{migrated} 个独立页）"]
    for t in tools:
        if t["status"] == "migrated":
            lines.append(f"- [{t['name']}]({SITE_BASE}tools/{t['toolset']}/{t['id']}.html)：{t.get('desc', '')}")
    open(os.path.join(HERE, "llms.txt"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
    return migrated


def build_ai_archive():
    body = """
<div class="crumb"><a href="../index.html">首页</a> / AI 工具归档</div>
<h1>AI 付费工具已归档</h1>
<p class="lead">为保持 GitHub 独立站，已移除全部原有付费 AI 平台的外链。历史 131 个 AI 付费工具不再提供跳转。</p>
<p><a class="more" href="../index.html">返回工具门户 →</a></p>
"""
    return page_shell("AI 工具归档 · 小凝 AI 工具集", "AI 付费工具归档说明", "../", body, "ai/index.html")


def write_redirect(path, target, canonical=None):
    canon = canonical or target
    html = f"""<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<link rel="icon" href="data:,">
<meta http-equiv="refresh" content="0; url={target}"><link rel="canonical" href="{canon}">
<title>页面已迁移</title></head><body><p>页面已迁移，<a href="{target}">继续访问</a>。</p></body></html>"""
    open(path, "w", encoding="utf-8").write(html)


def scrub_weavefox():
    n = 0
    for p in glob.glob(os.path.join(HERE, "**", "*.html"), recursive=True):
        if os.sep + "legacy-portal" + os.sep in p:
            continue
        s = open(p, encoding="utf-8", errors="ignore").read()
        ai_rel = os.path.relpath(os.path.join(HERE, "ai", "index.html"), os.path.dirname(p))
        ns = re.sub(r'href="https?://[^"]*weavefox[^"]*"', f'href="{ai_rel}"', s)
        if ns != s:
            open(p, "w", encoding="utf-8").write(ns); n += 1
    return n


def build():
    global FORM_SCHEMAS
    FORM_SCHEMAS = load_forms()
    cats = {c["id"]: c for c in load("categories.json")}
    toolsets = load("toolsets.json")
    tools = load("tools.json")
    # 首次切根前备份旧门户/旧搜索
    legacy_dir = os.path.join(HERE, "legacy-portal")
    os.makedirs(legacy_dir, exist_ok=True)
    if os.path.exists(os.path.join(HERE, "index.html")) and not os.path.exists(os.path.join(legacy_dir, "index.html")):
        shutil.copy2(os.path.join(HERE, "index.html"), os.path.join(legacy_dir, "index.html"))
    if os.path.exists(os.path.join(HERE, "search.html")) and not os.path.exists(os.path.join(HERE, "legacy-search.html")):
        shutil.copy2(os.path.join(HERE, "search.html"), os.path.join(HERE, "legacy-search.html"))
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
    # IA-R6：门户切根 + 注册表搜索 + AI 归档 + 旧副门户跳转 + 清外链
    open(os.path.join(HERE, "index.html"), "w", encoding="utf-8").write(
        build_portal_page(cats, toolsets, "", "index.html", "小凝 AI 工具集",
                          "免费、纯前端、本地运行：12 个分类 / 42 个工具集 / 1087 个工具。"))
    n_index = build_search_index(tools, toolsets)
    open(os.path.join(HERE, "search.html"), "w", encoding="utf-8").write(build_search_page(cats))
    n_sitemap = build_sitemap(cats, toolsets, tools)
    n_llms = build_llms(cats, toolsets, tools)
    os.makedirs(os.path.join(HERE, "ai"), exist_ok=True)
    open(os.path.join(HERE, "ai", "index.html"), "w", encoding="utf-8").write(build_ai_archive())
    os.makedirs(os.path.join(HERE, "utility"), exist_ok=True)
    write_redirect(os.path.join(HERE, "utility", "index.html"), "../index.html", SITE_BASE)
    os.makedirs(os.path.join(HERE, "agent"), exist_ok=True)
    write_redirect(os.path.join(HERE, "agent", "index.html"), "../c/agent/index.html", SITE_BASE + "c/agent/")
    n_scrub = scrub_weavefox()
    print(f"built: {len(toolsets)} toolset pages, {len(cats)} category pages, {tool_pages} tool pages, "
          f"root portal, search {n_index}, sitemap {n_sitemap}, llms {n_llms}, scrub {n_scrub}")


def build_portal_only():
    """R002：只重建根门户与搜索，避免全量构建重写 1087 个工具页。"""
    global FORM_SCHEMAS
    FORM_SCHEMAS = load_forms()
    cats = {c["id"]: c for c in load("categories.json")}
    toolsets = load("toolsets.json")
    tools = load("tools.json")
    portal_title = "小凝 AI 工具集"
    portal_lead = "免费、纯前端、本地运行：12 个分类 / 42 个工具集 / 1087 个工具。"
    open(os.path.join(HERE, "index.html"), "w", encoding="utf-8").write(
        build_portal_page(cats, toolsets, "", "index.html", portal_title, portal_lead))
    open(os.path.join(HERE, "search.html"), "w", encoding="utf-8").write(build_search_page(cats))
    print("portal-only built: index.html + search.html; tool pages untouched")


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
    ap.add_argument("--portal-only", action="store_true")
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()
    if a.init:
        init_registry()
    elif a.build:
        build()
    elif a.portal_only:
        build_portal_only()
    elif a.check:
        check()
    else:
        ap.print_help()
