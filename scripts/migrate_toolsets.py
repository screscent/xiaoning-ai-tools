#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把旧容器页的 GEN 实现抽成 assets/toolsets/<id>.js，并把注册表标记为 migrated。

只做“实现抽取”，页面仍由 build_pages.py 生成。
用法：python3 scripts/migrate_toolsets.py
"""
import json, os, re

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(HERE, "data", "registry")
OUT = os.path.join(HERE, "assets", "toolsets")
TARGETS = ["encode", "encoding", "codec", "base", "num", "hash", "url", "path", "xml",
           "clean", "textfmt", "textanalysis", "markdown", "entity", "text"]
UI_PATS = ["const $=", "const IMGMODE=", "function route(", "async function run(", "function run(", "document.querySelector"]


def extract_script(html):
    blocks = re.findall(r"<script([^>]*)>(.*?)</script>", html, re.S)
    js = [b for a, b in blocks if "src=" not in a and "ld+json" not in a and "application/json" not in a]
    return max(js, key=len) if js else ""


def main():
    os.makedirs(OUT, exist_ok=True)
    toolsets = json.load(open(os.path.join(REG, "toolsets.json"), encoding="utf-8"))
    tools = json.load(open(os.path.join(REG, "tools.json"), encoding="utf-8"))
    by_id = {t["id"]: t for t in toolsets}
    total = 0
    for tid in TARGETS:
        ts = by_id[tid]
        html = open(os.path.join(HERE, ts["legacy"]), encoding="utf-8", errors="replace").read()
        js = extract_script(html)
        if not js:
            print("SKIP", tid, "no script"); continue
        cuts = [js.find(p) for p in UI_PATS if js.find(p) >= 0]
        cut = min(cuts) if cuts else len(js)
        gi = js.find("const GEN")
        if gi >= 0 and gi > cut:
            cut = js.find(";", gi) + 1
        code = js[:cut].rstrip() + "\n\nwindow.TOOLSET_GEN=GEN;\n"
        out = os.path.join(OUT, tid + ".js")
        open(out, "w", encoding="utf-8").write(code)
        n = 0
        for t in tools:
            if t["toolset"] == tid and t["status"] != "migrated":
                t["status"] = "migrated"; n += 1
        total += n
        print(f"{tid}: {n} tools, js {len(code)//1024}KB")
    json.dump(tools, open(os.path.join(REG, "tools.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("migrated total", total, "all tool pages", sum(1 for t in tools if t["status"] == "migrated"))


if __name__ == "__main__":
    main()
