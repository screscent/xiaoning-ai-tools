#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R1601 容器工具页接入设计 token（幂等）。

对 tools-*.html（站根）与 sets/*.html：
  1) 在 style.css 之后注入 assets/xn-ds.css + assets/tools.css
  2) 首个 <body> 打 marker data-round="R1601"

用法：python3 apply_tools_v3.py [--dry-run]
"""
import argparse
import glob
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))


def apply_one(text, pre):
    ch = {"ds": 0, "skin": 0, "marker": 0}
    if 'xn-ds.css' not in text:
        pat = re.compile(r'([ \t]*)<link rel="stylesheet" href="' + re.escape(pre) + r'legacy/assets/xn-set\.css[^"]*"[^>]*>')
        def repl(m):
            ch["ds"] = 1
            ch["skin"] = 1
            return (m.group(0) +
                    f'\n{m.group(1)}<link rel="stylesheet" href="{pre}assets/xn-ds.css?v=20261204" data-xn-ds="1">'
                    f'\n{m.group(1)}<link rel="stylesheet" href="{pre}assets/tools.css?v=20261204" data-tools-skin="1">')
        new, n = pat.subn(repl, text, count=1)
        text = new
        if n == 0:
            pat2 = re.compile(r'([ \t]*)<link rel="canonical"[^>]*>')
            def repl2(m):
                ch["ds"] = 1
                ch["skin"] = 1
                return (m.group(0) +
                        f'\n{m.group(1)}<link rel="stylesheet" href="{pre}assets/xn-ds.css?v=20261204" data-xn-ds="1">'
                        f'\n{m.group(1)}<link rel="stylesheet" href="{pre}assets/tools.css?v=20261204" data-tools-skin="1">')
            text = pat2.sub(repl2, text, count=1)
    if 'data-round="R1601"' not in text and "<body>" in text:
        text = text.replace("<body>", '<body data-round="R1601">', 1)
        ch["marker"] = 1
    return text, ch


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    files = [(p, "") for p in sorted(glob.glob(os.path.join(HERE, "tools-*.html")))]
    files += [(p, "../") for p in sorted(glob.glob(os.path.join(HERE, "sets", "*.html")))]
    agg = {"files": len(files), "ds": 0, "skin": 0, "marker": 0}
    for p, pre in files:
        with open(p, encoding="utf-8") as f:
            text = f.read()
        out, ch = apply_one(text, pre)
        for k in ("ds", "skin", "marker"):
            agg[k] += ch[k]
        if not args.dry_run and out != text:
            with open(p, "w", encoding="utf-8") as f:
                f.write(out)
    print(("DRY-RUN " if args.dry_run else "") + " ".join(f"{k}={v}" for k, v in agg.items()))


if __name__ == "__main__":
    main()
