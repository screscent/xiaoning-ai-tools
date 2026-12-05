#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把旧容器页的 GEN 实现抽成 assets/toolsets/<id>.js，并把注册表标记为 migrated。

只做“实现抽取”，页面仍由 build_pages.py 生成。
用法：python3 scripts/migrate_toolsets.py
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(HERE, "data", "registry")
OUT = os.path.join(HERE, "assets", "toolsets")
TARGETS = ["jsonx", "jsonyaml", "json-codegen", "csv", "csvx",
           "regex", "diff", "codegen", "devref",
           "math", "unit", "engunit", "finance", "salary",
           "color", "health", "life", "travel",
           "sec", "verify", "privacy", "date", "time", "netcalc", "agent",
           "image", "imageproc"]
IMAGE_RUNTIME = {"imageproc"}
UI_PATS = ["const $=", "const IMGMODE=", "function route(", "async function run(", "function run(", "document.querySelector"]


def extract_script(html):
    blocks = re.findall(r"<script([^>]*)>(.*?)</script>", html, re.S)
    js = [b for a, b in blocks if "src=" not in a and "ld+json" not in a and "application/json" not in a]
    return max(js, key=len) if js else ""


def object_end(s, start):
    """从 start 处的 { 开始，返回匹配的 } 之后位置；跳过字符串/注释/模板串。"""
    i, depth, n = start, 0, len(s)
    while i < n:
        c = s[i]
        if c in "'\"`":
            q, i = c, i + 1
            while i < n:
                if s[i] == "\\":
                    i += 2; continue
                if s[i] == q:
                    i += 1; break
                i += 1
            continue
        if c == "/" and i + 1 < n and s[i + 1] == "/":
            i = s.find("\n", i); i = n if i < 0 else i + 1; continue
        if c == "/" and i + 1 < n and s[i + 1] == "*":
            i = s.find("*/", i + 2); i = n if i < 0 else i + 2; continue
        if c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                j = i + 1
                while j < n and s[j] in " \t\r\n": j += 1
                if j < n and s[j] == ";": j += 1
                return j
        i += 1
    return -1


def main():
    os.makedirs(OUT, exist_ok=True)
    toolsets = json.load(open(os.path.join(REG, "toolsets.json"), encoding="utf-8"))
    tools = json.load(open(os.path.join(REG, "tools.json"), encoding="utf-8"))
    by_id = {t["id"]: t for t in toolsets}
    total = 0
    targets = sys.argv[1:] or TARGETS
    for tid in targets:
        ts = by_id[tid]
        html = open(os.path.join(HERE, ts["legacy"]), encoding="utf-8", errors="replace").read()
        js = extract_script(html)
        if not js:
            print("SKIP", tid, "no script"); continue
        cuts = [js.find(p) for p in UI_PATS if js.find(p) >= 0]
        cut = min(cuts) if cuts else len(js)
        gi = js.find("const GEN")
        if gi >= 0:
            ge = object_end(js, js.find("{", gi))
            if ge > 0:
                cut = ge
            elif gi > cut:
                cut = js.find(";", gi) + 1
        code = js[:cut].rstrip() + "\n\nwindow.TOOLSET_GEN=GEN;\n"
        out = os.path.join(OUT, tid + ".js")
        open(out, "w", encoding="utf-8").write(code)
        n = 0
        for t in tools:
            if t["toolset"] == tid and t["status"] != "migrated":
                t["status"] = "migrated"; n += 1
            if t["toolset"] == tid and tid in IMAGE_RUNTIME:
                t["runtime"] = "image"
        total += n
        print(f"{tid}: {n} tools, js {len(code)//1024}KB")
    json.dump(tools, open(os.path.join(REG, "tools.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("migrated total", total, "all tool pages", sum(1 for t in tools if t["status"] == "migrated"))


if __name__ == "__main__":
    main()
