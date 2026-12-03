#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R1544 站点级 3 页 v2 批量应用（幂等）。

对 search.html / pricing.html / 404.html：
  1) 在 style.css 之后注入 xn-ds.css（404 用项目绝对路径，与既有 style.css 同口径）
  2) 内联 <style> 全量 token 化（十六进制 → var(--token)）+ 字号阶梯归一 + 焦点 2px
  3) 首个 <body> 打 marker data-round="R1544"

用法：python3 apply_sitelevel_v2.py [--dry-run]
"""
import argparse
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
PAGES = ["search.html", "pricing.html", "404.html"]

HEX_MAP = {
    "#f7f9ff": "var(--bg-soft)",
    "#eef3ff": "var(--blue-100)",
    "#f4f0ff": "var(--indigo-050)",
    "#f6f0ff": "var(--indigo-050)",
    "#e3e9f7": "var(--line-150)",
    "#3a4666": "var(--ink-550)",
    "#6b6b70": "var(--ink-500)",
    "#6b7280": "var(--ink-500)",
    "#2f6bff": "var(--blue-600)",
    "#7aa2ff": "var(--blue-500)",
    "#ffffff": "var(--bg-white)",
    "#fff3bf": "var(--amber-100)",
    "#1c1c1e": "var(--ink-900)",
    "#eef0f4": "var(--line-075)",
    "#34c38f": "var(--teal-700)",
    "#5fd6a6": "var(--teal-600)",
    "#7b5cff": "var(--indigo-600)",
    "#a78bff": "var(--indigo-500)",
    "#ff8a3d": "var(--amber-600)",
    "#ffb27a": "var(--amber-500)",
    "#4a4a4f": "var(--ink-600)",
    "#f5f7fb": "var(--bg-table)",
    "#f0fbf4": "var(--teal-050)",
    "#e2f7ec": "var(--teal-100)",
    "#1f9d63": "var(--teal-700)",
    "#55555c": "var(--ink-600)",
    "#cfdcff": "var(--blue-200)",
    "#d9dde3": "var(--line-050)",
    "#c7d6ff": "var(--blue-300)",
    "#4338ca": "var(--indigo-600)",
    "#fafbff": "var(--bg-soft)",
    "#fff": "var(--bg-white)",
}
FONT_MAP = {
    "30px": "var(--text-4xl)",
    "24px": "var(--text-2xl)",
    "22px": "var(--text-xl)",
    "20px": "var(--text-xl)",
    "16px": "var(--text-base)",
    "15px": "var(--text-base)",
    "14px": "var(--text-md)",
    "13px": "var(--text-sm)",
    "12px": "var(--text-xs)",
}

EXTRA = ("\n/* R1544：焦点可见 + 减少动效（页面级） */\n"
         "a:focus-visible,button:focus-visible,select:focus-visible{outline:2px solid var(--blue-600);outline-offset:2px}\n"
         "@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}\n")


def tokenize_css(css):
    keys = sorted(HEX_MAP, key=len, reverse=True)
    for k in keys:
        css = re.sub(re.escape(k) + r'(?![0-9a-fA-F])', HEX_MAP[k], css, flags=re.I)
    def fs(m):
        return "font-size:" + FONT_MAP.get(m.group(1), m.group(1))
    css = re.sub(r'font-size:\s*([0-9.]+px)', fs, css)
    css = css.replace("outline:none", "outline:2px solid var(--blue-600);outline-offset:2px")
    return css


def apply_one(text, is404):
    ch = {"ds": 0, "marker": 0, "css": 0}
    ds = ('<link rel="stylesheet" href="/xiaoning-ai-tools/assets/xn-ds.css?v=20261203" data-xn-ds="1">'
          if is404 else
          '<link rel="stylesheet" href="assets/xn-ds.css?v=20261203" data-xn-ds="1">')
    anchor = ('<link rel="stylesheet" href="/xiaoning-ai-tools/assets/style.css">'
              if is404 else
              '<link rel="stylesheet" href="assets/style.css">')
    if 'data-xn-ds="1"' not in text and anchor in text:
        text = text.replace(anchor, anchor + "\n" + ds, 1)
        ch["ds"] = 1

    had_r1544 = "R1544" in text
    text = re.sub(r'<style([^>]*)>(.*?)</style>',
                  lambda m: m.group(0) if "R1544" in m.group(2) else m.group(0).replace(m.group(2), tokenize_css(m.group(2)) + EXTRA, 1),
                  text, flags=re.S)
    ch["css"] = 1 if (not had_r1544 and "R1544" in text) else 0

    if 'data-round="R1544"' not in text and "<body>" in text:
        text = text.replace("<body>", '<body data-round="R1544">', 1)
        ch["marker"] = 1
    return text, ch


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    agg = {"files": len(PAGES), "ds": 0, "marker": 0, "css": 0}
    for rel in PAGES:
        p = os.path.join(HERE, rel)
        with open(p, encoding="utf-8") as f:
            text = f.read()
        out, ch = apply_one(text, rel == "404.html")
        for k in ("ds", "marker", "css"):
            agg[k] += ch[k]
        if not args.dry_run and out != text:
            with open(p, "w", encoding="utf-8") as f:
                f.write(out)
    print(("DRY-RUN " if args.dry_run else "") + " ".join(f"{k}={v}" for k, v in agg.items()))


if __name__ == "__main__":
    main()
