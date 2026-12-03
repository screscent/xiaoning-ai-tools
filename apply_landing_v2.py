#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R1541 落地页模板 v2 批量应用（幂等）。

对 tools/*.html 做四项确定性变换：
  1) 在 style.css 之后注入 xn-ds.css（token 源，必须先于 landing.css）
  2) <body> 打 marker data-round="R1541"
  3) 「同分类的其他工具」h2 增加 id="peers"（次按钮锚点）
  4) 主 CTA 增加次按钮 ghost「看同类工具」→ 形成 1 主 1 次层级

用法：python3 apply_landing_v2.py [--dry-run]
"""
import argparse
import glob
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.join(HERE, "tools")


def apply_one(text):
    changes = {"ds": 0, "marker": 0, "peers": 0, "cta": 0}

    if "assets/xn-ds.css" not in text:
        old = '<link rel="stylesheet" href="../assets/style.css">'
        new = old + '\n<link rel="stylesheet" href="../assets/xn-ds.css">'
        if old in text:
            text = text.replace(old, new, 1)
            changes["ds"] = 1

    if 'data-round="R1541"' not in text:
        if "<body>" in text:
            text = text.replace("<body>", '<body data-round="R1541">', 1)
            changes["marker"] = 1

    if '<h2 id="peers">' not in text:
        old = "<h2>同分类的其他工具</h2>"
        if old in text:
            text = text.replace(old, '<h2 id="peers">同分类的其他工具</h2>', 1)
            changes["peers"] = 1

    if 'href="#peers">看同类工具' not in text:
        pat = re.compile(r'(<p class="cta">)(<a class="btn" [^>]*>.*?</a>)(</p>)', re.S)
        def repl(m):
            changes["cta"] = 1
            return m.group(1) + m.group(2) + '<a class="btn ghost" href="#peers">看同类工具</a>' + m.group(3)
        text, n = pat.subn(repl, text, count=1)
        if n == 0:
            changes["cta"] = 0

    return text, changes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    files = sorted(glob.glob(os.path.join(TOOLS, "*.html")))
    agg = {"files": len(files), "ds": 0, "marker": 0, "peers": 0, "cta": 0}
    for p in files:
        with open(p, encoding="utf-8") as f:
            text = f.read()
        out, ch = apply_one(text)
        for k in ("ds", "marker", "peers", "cta"):
            agg[k] += ch[k]
        if not args.dry_run and out != text:
            with open(p, "w", encoding="utf-8") as f:
                f.write(out)
    print(("DRY-RUN " if args.dry_run else "") + " ".join(f"{k}={v}" for k, v in agg.items()))


if __name__ == "__main__":
    main()
