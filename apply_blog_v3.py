#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R1545 博客 v3 批量应用（幂等）。

对 blog/*.html（列表 1 + 文章 174）：
  1) 注入 ../assets/xn-ds.css（token 源）
  2) 文章页 blogpost.css 版本提升 v=20261203
  3) 列表页内联 <style> 全量 token 化 + 焦点 2px + 降级动效
  4) 首个 <body> 打 marker data-round="R1545"

用法：python3 apply_blog_v3.py [--dry-run]
"""
import argparse
import glob
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
BLOG = os.path.join(HERE, "blog")
DS_LINK = '<link rel="stylesheet" href="../assets/xn-ds.css?v=20261203" data-xn-ds="1">'

HEX_MAP = {
    "#efe3c8": "var(--line-amber)",
    "#efdcb2": "var(--line-amber)",
    "#f3cc7a": "var(--amber-500)",
    "#f0c46a": "var(--amber-500)",
    "#e0a52a": "var(--amber-600)",
    "#c8921a": "var(--amber-600)",
    "#a8721a": "var(--amber-700)",
    "#8a6108": "var(--amber-700)",
    "#fff6e0": "var(--amber-100)",
    "#fffaf0": "var(--amber-050)",
    "#f5f6f8": "var(--bg-050)",
    "#d9dde3": "var(--line-050)",
    "#e6e6ea": "var(--line-200)",
    "#cfdcff": "var(--blue-200)",
    "#2f6bff": "var(--blue-600)",
    "#1c1c1e": "var(--ink-900)",
    "#6b6b70": "var(--ink-500)",
    "#ffffff": "var(--bg-white)",
    "#fff": "var(--bg-white)",
}
FONT_MAP = {
    "30px": "var(--text-4xl)",
    "24px": "var(--text-2xl)",
    "20px": "var(--text-xl)",
    "18px": "var(--text-lg)",
    "15px": "var(--text-base)",
    "14px": "var(--text-md)",
    "13px": "var(--text-sm)",
    "12px": "var(--text-xs)",
}
EXTRA = ("\n/* R1545：焦点可见 + 减少动效（页面级） */\n"
         "h1{font-size:var(--text-4xl)}\n"
         "@media(max-width:640px){h1{font-size:var(--text-2xl)}}\n"
         "a:focus-visible,button:focus-visible,select:focus-visible{outline:2px solid var(--blue-600);outline-offset:2px}\n"
         "@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}\n")


def tokenize_css(css):
    for k in sorted(HEX_MAP, key=len, reverse=True):
        css = re.sub(re.escape(k) + r'(?![0-9a-fA-F])', HEX_MAP[k], css, flags=re.I)
    css = re.sub(r'font-size:\s*([0-9.]+px)', lambda m: "font-size:" + FONT_MAP.get(m.group(1), m.group(1)), css)
    return css.replace("outline:none", "outline:2px solid var(--blue-600);outline-offset:2px")


def apply_one(text, is_list):
    ch = {"ds": 0, "ver": 0, "marker": 0, "css": 0}
    if 'data-xn-ds="1"' not in text:
        if is_list:
            anchor = '<link rel="stylesheet" href="../assets/style.css">'
            if anchor in text:
                text = text.replace(anchor, anchor + "\n" + DS_LINK, 1)
                ch["ds"] = 1
        else:
            pat = re.compile(r'([ \t]*)<link rel="stylesheet" href="\.\./assets/blogpost\.css[^"]*"[^>]*>')
            def repl(m):
                ch["ds"] = 1
                return f'{m.group(1)}{DS_LINK}\n{m.group(1)}{m.group(0).lstrip()}'
            text = pat.sub(repl, text, count=1)

    if not is_list:
        if "blogpost.css?v=20261203" not in text:
            text, n = re.subn(r'(\.\./assets/blogpost\.css)(\?v=[^"]*)?(")', r'\1?v=20261203\3', text, count=1)
            ch["ver"] = n
    else:
        had = "R1545" in text
        text = re.sub(r'<style([^>]*)>(.*?)</style>',
                      lambda m: m.group(0) if "R1545" in m.group(2) else m.group(0).replace(m.group(2), tokenize_css(m.group(2)) + EXTRA, 1),
                      text, flags=re.S)
        ch["css"] = 1 if (not had and "R1545" in text) else 0

    if 'data-round="R1545"' not in text and "<body>" in text:
        text = text.replace("<body>", '<body data-round="R1545">', 1)
        ch["marker"] = 1
    return text, ch


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    files = sorted(glob.glob(os.path.join(BLOG, "*.html")))
    agg = {"files": len(files), "ds": 0, "ver": 0, "marker": 0, "css": 0}
    for p in files:
        is_list = os.path.basename(p) == "index.html"
        with open(p, encoding="utf-8") as f:
            text = f.read()
        out, ch = apply_one(text, is_list)
        for k in ("ds", "ver", "marker", "css"):
            agg[k] += ch[k]
        if not args.dry_run and out != text:
            with open(p, "w", encoding="utf-8") as f:
                f.write(out)
    print(("DRY-RUN " if args.dry_run else "") + " ".join(f"{k}={v}" for k, v in agg.items()))


if __name__ == "__main__":
    main()
