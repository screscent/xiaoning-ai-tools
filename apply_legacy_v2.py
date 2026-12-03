#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R1542 legacy 皮肤 v2 批量应用（幂等）。

对 legacy/*.html 做三项确定性变换：
  1) 在 xn-ux.css 之前注入 ../assets/xn-ds.css（token 源，必须先于皮肤）
  2) xn-ux.css 版本号提升到 v=20261203（刷新 CDN 缓存）
  3) 首个 <body> 打 marker data-round="R1542"

用法：python3 apply_legacy_v2.py [--dry-run]
"""
import argparse
import glob
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
LEGACY = os.path.join(HERE, "legacy")
DS_LINK = '<link rel="stylesheet" href="../assets/xn-ds.css?v=20261203" data-xn-ds="1">'


def apply_one(text):
    changes = {"ds": 0, "ver": 0, "marker": 0}

    if 'data-xn-ds="1"' not in text:
        pat = re.compile(r'([ \t]*)<link rel="stylesheet" href="\./assets/xn-ux\.css[^"]*"[^>]*>')
        def repl(m):
            changes["ds"] = 1
            return f'{m.group(1)}{DS_LINK}\n{m.group(1)}{m.group(0).lstrip()}'
        text = pat.sub(repl, text, count=1)

    if "xn-ux.css?v=20261203" not in text:
        text, n = re.subn(r'(\./assets/xn-ux\.css)(\?v=[^"]*)?(")', r'\1?v=20261203\3', text, count=1)
        changes["ver"] = n

    if 'data-round="R1542"' not in text:
        if "<body>" in text:
            text = text.replace("<body>", '<body data-round="R1542">', 1)
            changes["marker"] = 1

    return text, changes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    files = sorted(glob.glob(os.path.join(LEGACY, "*.html")))
    agg = {"files": len(files), "ds": 0, "ver": 0, "marker": 0}
    for p in files:
        with open(p, encoding="utf-8", errors="surrogateescape") as f:
            text = f.read()
        out, ch = apply_one(text)
        for k in ("ds", "ver", "marker"):
            agg[k] += ch[k]
        if not args.dry_run and out != text:
            with open(p, "w", encoding="utf-8", errors="surrogateescape") as f:
                f.write(out)
    print(("DRY-RUN " if args.dry_run else "") + " ".join(f"{k}={v}" for k, v in agg.items()))


if __name__ == "__main__":
    main()
