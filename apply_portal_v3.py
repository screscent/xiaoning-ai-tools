#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R1543 门户/分类页 v3 批量应用（幂等）。

对 3 门户 + 9 分类页（共 12 页）做三项确定性变换：
  1) 在 portal.css 之前注入 ../assets/xn-ds.css（token 源）
  2) portal.css 版本提升 v=20261203
  3) 首个 <body> 打 marker data-round="R1543"

用法：python3 apply_portal_v3.py [--dry-run]
"""
import argparse
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
FILES = ["ai/index.html", "utility/index.html", "agent/index.html"] + [
    os.path.join("categories", f"{x}.html")
    for x in ["dev", "ecommerce", "family-pet", "job", "life", "media", "office", "study", "utility"]
]
DS_LINK = '<link rel="stylesheet" href="../assets/xn-ds.css?v=20261203" data-xn-ds="1">'


def apply_one(text):
    ch = {"ds": 0, "ver": 0, "marker": 0}
    if 'data-xn-ds="1"' not in text:
        pat = re.compile(r'([ \t]*)<link rel="stylesheet" href="\.\./assets/portal\.css[^"]*"[^>]*>')
        def repl(m):
            ch["ds"] = 1
            return f'{m.group(1)}{DS_LINK}\n{m.group(1)}{m.group(0).lstrip()}'
        text = pat.sub(repl, text, count=1)
    if "portal.css?v=20261203" not in text:
        text, n = re.subn(r'(\.\./assets/portal\.css)(\?v=[^"]*)?(")', r'\1?v=20261203\3', text, count=1)
        ch["ver"] = n
    if 'data-round="R1543"' not in text:
        if "<body>" in text:
            text = text.replace("<body>", '<body data-round="R1543">', 1)
            ch["marker"] = 1
    return text, ch


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    agg = {"files": len(FILES), "ds": 0, "ver": 0, "marker": 0}
    for rel in FILES:
        p = os.path.join(HERE, rel)
        with open(p, encoding="utf-8") as f:
            text = f.read()
        out, ch = apply_one(text)
        for k in ("ds", "ver", "marker"):
            agg[k] += ch[k]
        if not args.dry_run and out != text:
            with open(p, "w", encoding="utf-8") as f:
                f.write(out)
    print(("DRY-RUN " if args.dry_run else "") + " ".join(f"{k}={v}" for k, v in agg.items()))


if __name__ == "__main__":
    main()
