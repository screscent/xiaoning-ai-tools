#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""OSS 注册表与纯静态页面生成器（R001）。

只读写 data/oss、assets/search-index-oss.js 与 oss/，不依赖主站生成器。
所有输出均为确定性内容；重复构建通过 sha256 比较避免无意义写入。
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import html
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
OUTER_ROOT = ROOT.parent.parent
DATA_DIR = ROOT / "data" / "oss"
OSS_DIR = ROOT / "oss"
ASSETS_DIR = ROOT / "assets"
SITE_ORIGIN = "https://screscent.github.io/xiaoning-ai-tools"
SOURCE_UPDATED_AT = "2026-12-16"
SMALL_SCENARIOS = {
    ("enterprise", "proc"),
    ("public", "accessibility"),
    ("ai", "rag"),
    ("ai", "agent"),
    ("ai", "ml"),
}
EXPECTED_COUNTS = {"categories": 16, "scenarios": 81, "libs": 2454}
AUTHOR_HTML = """<div class="author-block oss-author">
<p><strong>人类作者</strong>：月牙寂（龚浩华）｜联系：15980989344｜邮箱：29185807@qq.com｜微信公众号：月牙寂</p>
<p><strong>Agent 作者</strong>：月绡凝（小凝）</p>
</div>"""
CONFIDENCE_NAMES = {"high": "高", "medium": "中", "pending": "待复核", "低": "待复核"}
EDITABLE_FIELDS = {
    "built", "summary", "name", "module", "license", "quality_tier", "content_tier",
    "related", "capabilities", "use_cases", "boundaries", "evidence", "updated_at",
}
# 分类/排除关系只允许带 editor/reason/date 的人工覆盖，不继承旧导入值。
CATALOG_OVERRIDE_FIELDS = {"l1", "l2", "alternative_of", "moved_from", "discovery_hidden"}


def e(value: object) -> str:
    return html.escape("" if value is None else str(value), quote=True)


def json_text(value: object) -> str:
    return json.dumps(value, ensure_ascii=False, indent=2) + "\n"


def compact_json(value: object) -> str:
    return (json.dumps(value, ensure_ascii=False, separators=(",", ":"))
            .replace("</", "<\\/").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029"))


def load_json(path: Path, default):
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def items_of(value) -> list:
    if isinstance(value, list):
        return value
    if isinstance(value, dict) and isinstance(value.get("items"), list):
        return value["items"]
    return []


def write_if_changed(path: Path, content: str, changed: list[str] | None = None) -> bool:
    path.parent.mkdir(parents=True, exist_ok=True)
    raw = content.encode("utf-8")
    old_hash = hashlib.sha256(path.read_bytes()).hexdigest() if path.exists() else ""
    new_hash = hashlib.sha256(raw).hexdigest()
    if old_hash == new_hash:
        return False
    path.write_bytes(raw)
    if changed is not None:
        try:
            label = path.relative_to(ROOT).as_posix()
        except ValueError:
            label = str(path)
        changed.append(label)
    return True


def normalize_url(value: str) -> str:
    """Normalize the upstream repository entry, not the Go module subpath.

    Source rows often store module paths such as owner/repo/v2 or
    owner/repo/pkg/sub. GitHub only serves the repository root at
    github.com/<owner>/<repo>; the full module remains in ``module``.
    Other forges may use different subdirectory/tree conventions and are
    intentionally left unchanged until their URL rules are verified.
    """
    value = (value or "").strip()
    if not value:
        return ""
    if not re.match(r"^https?://", value, re.I):
        value = "https://" + value.lstrip("/")
    parsed = urlparse(value)
    if (parsed.hostname or "").lower() in {"github.com", "www.github.com"}:
        parts = [part for part in parsed.path.split("/") if part]
        if len(parts) >= 2 and parts[0] not in {"", ".", ".."} and parts[1] not in {"", ".", "..", "..."}:
            return f"https://github.com/{parts[0]}/{parts[1]}"
    return value


REPOSITORY_URL_FIXTURES = (
    ("github.com/panjf2000/ants/v2", "https://github.com/panjf2000/ants"),
    ("https://github.com/bykclk/crx-packager/pkg/crx", "https://github.com/bykclk/crx-packager"),
    ("github.com/colespringer/waxflow/codec/ape", "https://github.com/colespringer/waxflow"),
    ("https://github.com/mholt/archives", "https://github.com/mholt/archives"),
    ("https://gitlab.com/example/group/project/-/tree/main/pkg", "https://gitlab.com/example/group/project/-/tree/main/pkg"),
)


def repository_url_fixture_errors() -> list[str]:
    return [
        f"repository URL fixture 失败: {source} -> {normalize_url(source)} != {expected}"
        for source, expected in REPOSITORY_URL_FIXTURES
        if normalize_url(source) != expected
    ]


def stable_slug(repo: str, seq: object = "") -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", (repo or "").lower()).strip("-")
    return slug or f"lib-{seq or 'unknown'}"


def number_or_none(value: str) -> tuple[float | int | None, str]:
    raw = (value or "").strip()
    if not raw:
        return None, ""
    match = re.match(r"^(\d+(?:\.\d+)?)", raw)
    if not match:
        return None, raw
    number = float(match.group(1))
    if number.is_integer():
        number = int(number)
    return number, raw


def catalog_paths(catalog_dir: Path | None, source_csv: Path | None) -> tuple[Path, Path]:
    if catalog_dir is None:
        candidates = [
            OUTER_ROOT / "docs" / "方案" / "data",
            ROOT / "docs" / "方案" / "data",
        ]
        catalog_dir = next((p for p in candidates if (p / "开源库清单-分类树.json").exists()), candidates[0])
    if source_csv is None:
        source_csv = catalog_dir / "开源库清单-建页主集-2454.csv"
    tree = catalog_dir / "开源库清单-分类树.json"
    return tree, source_csv


def import_catalog(catalog_dir: Path | None = None, source_csv: Path | None = None) -> dict:
    tree_path, csv_path = catalog_paths(catalog_dir, source_csv)
    tree = json.loads(tree_path.read_text(encoding="utf-8"))
    with csv_path.open(encoding="utf-8-sig", newline="") as handle:
        rows = list(csv.DictReader(handle))

    categories = []
    scenarios = []
    for order, cat in enumerate(tree.get("categories", []), 1):
        cid = str(cat.get("id", "")).strip()
        cat_scenarios = cat.get("scenarios", [])
        categories.append({
            "id": cid,
            "name": str(cat.get("name", "")).strip(),
            "desc": str(cat.get("desc", "")).strip(),
            "order": order,
            "status": "active",
            "scenario_count": len(cat_scenarios),
            "lib_count": 0,
        })
        for s_order, scenario in enumerate(cat_scenarios, 1):
            sid = str(scenario.get("id", "")).strip()
            scenarios.append({
                "id": sid,
                "name": str(scenario.get("name", "")).strip(),
                "l1": cid,
                "desc": str(scenario.get("desc", "")).strip(),
                "order": s_order,
                "status": "active",
                "aliases": [],
                "build_page": False,
                "lib_count": 0,
            })

    previous = {str(x.get("repo", "")): x for x in items_of(load_json(DATA_DIR / "libs.json", []))}
    counts = Counter()
    libs = []
    slug_counts = Counter(stable_slug(row.get("repo", ""), row.get("seq", "")) for row in rows)
    used_slugs = Counter()
    collisions = []
    import_errors = []
    size_notes = 0
    size_missing = []

    for row_index, row in enumerate(rows, 1):
        repo = row.get("repo", "").strip()
        seq_raw = row.get("seq", "").strip()
        try:
            source_seq = int(seq_raw)
        except ValueError:
            source_seq = seq_raw
        base = stable_slug(repo, seq_raw)
        used_slugs[base] += 1
        lib_id = base
        if slug_counts[base] > 1:
            suffix = source_seq if source_seq != "" else row_index
            lib_id = f"{base}-{suffix}"
            collisions.append({"repo": repo, "id": lib_id, "seq": source_seq})
        l1 = row.get("category_l1", "").strip()
        l2 = row.get("category_l2", "").strip()
        counts[(l1, l2)] += 1
        size, size_raw = number_or_none(row.get("size_mb", ""))
        if size_raw and size is None:
            size_missing.append({"seq": source_seq, "repo": repo, "raw": size_raw})
        if size_raw and size_raw != str(size):
            size_notes += 1
        confidence = (row.get("confidence_name") or "").strip()
        if confidence not in {"高", "中", "待复核"}:
            confidence = CONFIDENCE_NAMES.get(row.get("confidence", "").strip(), "待复核")
        item = {
            "id": lib_id,
            "repo": repo,
            "module": row.get("module_path", "").strip(),
            "url": normalize_url(row.get("repo_url", "")),
            "name": repo,
            "l1": l1,
            "l2": l2,
            "confidence": confidence,
            "confidence_key": row.get("confidence", "").strip(),
            "license": row.get("license", "").strip(),
            "quality_tier": row.get("quality_tier", "").strip(),
            "size_mb": size,
            "dependency": row.get("dependency", "").strip(),
            "language": row.get("language", "").strip(),
            "availability": row.get("availability", "").strip(),
            "alternative_of": row.get("alternative_of", "").strip(),
            # 原始说明只保留在外层只读 CSV；公开注册表不承载过程记录。
            "summary": "",
            "source_seq": source_seq,
            "content_tier": "T-A",
            "built": False,
            "related": [],
            "capabilities": [],
            "use_cases": [],
            "boundaries": [],
            "evidence": {},
            "updated_at": SOURCE_UPDATED_AT,
        }
        old = previous.get(repo)
        if old:
            for field in EDITABLE_FIELDS:
                # summary 只能来自带 editor/reason/date 的 overrides，绝不继承旧导入原文。
                if field == "summary":
                    continue
                if field in old:
                    item[field] = old[field]
        libs.append(item)

    for scenario in scenarios:
        number = counts[(scenario["l1"], scenario["id"])]
        scenario["lib_count"] = number
        scenario["build_page"] = number >= 5
    cat_counts = Counter()
    for (l1, _l2), number in counts.items():
        cat_counts[l1] += number
    for cat in categories:
        cat["lib_count"] = cat_counts[cat["id"]]

    overrides_doc = load_json(DATA_DIR / "overrides.json", {"items": []})
    override_items = items_of(overrides_doc)
    by_id = {x["id"]: x for x in libs}
    for override in override_items:
        if not isinstance(override, dict):
            continue
        target = override.get("id") or override.get("key")
        lib = by_id.get(target)
        if not lib:
            continue
        fields = override.get("fields")
        if not isinstance(fields, dict):
            fields = {k: v for k, v in override.items()
                      if k not in {"id", "key", "editor", "reason", "date", "active", "fields"}}
        for field, value in fields.items():
            if field in EDITABLE_FIELDS or field in CATALOG_OVERRIDE_FIELDS:
                lib[field] = value

    # 人工分类覆盖后必须按最终归属重算聚合计数与独立 L2 门槛。
    scenario_counts = Counter((x["l1"], x["l2"]) for x in libs)
    for scenario in scenarios:
        number = scenario_counts[(scenario["l1"], scenario["id"])]
        scenario["lib_count"] = number
        scenario["build_page"] = number >= 5
    cat_counts = Counter(x["l1"] for x in libs)
    for cat in categories:
        cat["lib_count"] = cat_counts[cat["id"]]

    changed = []
    write_if_changed(DATA_DIR / "categories.json", json_text(categories), changed)
    write_if_changed(DATA_DIR / "scenarios.json", json_text(scenarios), changed)
    write_if_changed(DATA_DIR / "libs.json", json_text(libs), changed)
    if not (DATA_DIR / "overrides.json").exists():
        write_if_changed(DATA_DIR / "overrides.json", json_text({"items": []}), changed)
    if not (DATA_DIR / "exemptions.json").exists():
        write_if_changed(DATA_DIR / "exemptions.json", json_text({"items": []}), changed)

    for lib in libs:
        if not lib["module"]:
            import_errors.append(f"module 为空: seq={lib['source_seq']} repo={lib['repo']}")
        if not lib["license"]:
            import_errors.append(f"license 为空: seq={lib['source_seq']} repo={lib['repo']}")
        if not lib["url"]:
            import_errors.append(f"repo_url 为空: seq={lib['source_seq']} repo={lib['repo']}")

    return {
        "ok": not import_errors,
        "counts": {"categories": len(categories), "scenarios": len(scenarios), "libs": len(libs)},
        "changed": changed,
        "errors": import_errors,
        "warnings": (
            [f"size_mb 含说明文字，已提取开头数字并保留原文：{size_notes} 行"] if size_notes else []
        ) + ([f"size_mb 无数值，按 null 保留原文：{len(size_missing)} 行"] if size_missing else []),
        "size_missing": size_missing,
        "slug_collisions": collisions,
        "source": {"tree": str(tree_path), "csv": str(csv_path)},
    }


def registry_data():
    categories = items_of(load_json(DATA_DIR / "categories.json", []))
    scenarios = items_of(load_json(DATA_DIR / "scenarios.json", []))
    libs = items_of(load_json(DATA_DIR / "libs.json", []))
    overrides = items_of(load_json(DATA_DIR / "overrides.json", []))
    exemptions = items_of(load_json(DATA_DIR / "exemptions.json", []))
    return categories, scenarios, libs, overrides, exemptions


PUBLIC_PROCESS_PHRASES = (
    "原构建失败", "路径修正", "备选", "去重标记", "去重+1", "联网复测", "联网复核",
    "无 git tag", "@latest 不可解析", "构建/许可/依赖/体积", "构建复核通过",
    "模块缓存只读", "本轮", "批次", "source_summary", "size_mb_raw",
    "上游记录", "判定证据记录", "证据编号", "待纸面",
)
FIXTURE_SECTIONS = (
    "oss-detail-hero", "oss-facts", "oss-overview", "oss-capabilities", "oss-usecases", "oss-quickstart",
    "oss-evidence", "oss-limits", "oss-license", "oss-related", "oss-source",
)


def public_html_paths(include_fixture: bool = False) -> list[Path]:
    if not OSS_DIR.exists():
        return []
    return sorted(
        p for p in OSS_DIR.rglob("*.html")
        if include_fixture or p.name != "_template-fixture.html"
    )


def check_generated_html(include_fixture: bool = False, libs: list | None = None) -> dict:
    errors = []
    _cats, _scenarios, _libs, overrides, _exemptions = registry_data()
    alias_paths = {
        str(fields.get("moved_from"))
        for item in overrides if isinstance(item, dict)
        for fields in [item.get("fields") if isinstance(item.get("fields"), dict) else item]
        if fields.get("moved_from")
    }
    pages = 0
    title_max = 0
    description_max = 0
    phrase_hits = []
    for path in public_html_paths(include_fixture):
        rel = path.relative_to(ROOT).as_posix()
        text = path.read_text(encoding="utf-8")
        pages += 1
        if rel in alias_paths:
            if text.count('name="robots" content="noindex,nofollow"') != 1 or len(re.findall(r'<link rel="canonical" href="[^"]+">', text)) != 1 or 'http-equiv="refresh"' not in text:
                errors.append(f"{rel}: moved alias 必须有 noindex/canonical/refresh")
            continue
        titles = re.findall(r"<title>(.*?)</title>", text, re.S)
        descriptions = re.findall(r'<meta name="description" content="(.*?)">', text, re.S)
        h1_count = len(re.findall(r"<h1\b", text))
        if len(titles) != 1 or h1_count != 1:
            errors.append(f"{rel}: title/h1 数量异常 title={len(titles)} h1={h1_count}")
        if len(descriptions) != 1:
            errors.append(f"{rel}: description 数量异常")
        if text.count('name="robots" content="noindex,nofollow"') != 1:
            errors.append(f"{rel}: robots 不是 noindex,nofollow")
        if len(re.findall(r'<link rel="canonical" href="[^"]+">', text)) != 1:
            errors.append(f"{rel}: canonical 缺失或重复")
        if titles:
            title = html.unescape(titles[0])
            title_max = max(title_max, len(title))
            if len(title) > 60:
                errors.append(f"{rel}: title {len(title)}>60")
            if f'property="og:title" content="{e(title)}"' not in text or f'name="twitter:title" content="{e(title)}"' not in text:
                errors.append(f"{rel}: og/twitter title 未同步")
        if descriptions:
            desc = html.unescape(descriptions[0])
            description_max = max(description_max, len(desc))
            if len(desc) > 120:
                errors.append(f"{rel}: description {len(desc)}>120")
            if f'property="og:description" content="{e(desc)}"' not in text or f'name="twitter:description" content="{e(desc)}"' not in text:
                errors.append(f"{rel}: og/twitter description 未同步")
        for phrase in PUBLIC_PROCESS_PHRASES:
            if phrase in text:
                phrase_hits.append({"page": rel, "phrase": phrase})
                errors.append(f"{rel}: 公开内容含过程措辞 {phrase}")
    index_path = ASSETS_DIR / "search-index-oss.js"
    search_path = ASSETS_DIR / "oss-search.js"
    search_text = (index_path.read_text(encoding="utf-8") if index_path.exists() else "")
    if search_path.exists():
        search_text += "\n" + search_path.read_text(encoding="utf-8")
    if search_text:
        for phrase in PUBLIC_PROCESS_PHRASES:
            if phrase in search_text:
                phrase_hits.append({"page": "assets/search-index-oss.js", "phrase": phrase})
                errors.append(f"search-index-oss.js 含过程措辞 {phrase}")
    public_json_paths = sorted((DATA_DIR / "*.json").parent.glob("*.json"))
    for path in public_json_paths:
        text = path.read_text(encoding="utf-8")
        for phrase in ("source_summary", "size_mb_raw", "原构建失败", "联网复核", "无 git tag"):
            if phrase in text:
                phrase_hits.append({"page": path.relative_to(ROOT).as_posix(), "phrase": phrase})
                errors.append(f"公开注册表含禁止字段/过程措辞 {phrase}: {path.name}")
    raw_leaks = []
    fixture_path = OSS_DIR / "_template-fixture.html"
    fixture = {"exists": fixture_path.exists(), "checked": include_fixture and fixture_path.exists(), "sections": {}}
    if include_fixture:
        if not fixture_path.exists():
            errors.append("fixture 不存在：先运行 --fixture")
        else:
            fixture_text = fixture_path.read_text(encoding="utf-8")
            for section in FIXTURE_SECTIONS:
                present = (
                    'class="oss-hero oss-detail-hero"' in fixture_text
                    if section == "oss-detail-hero" else f'id="{section}"' in fixture_text
                )
                fixture["sections"][section] = present
                if not present:
                    errors.append(f"fixture 缺少段落 {section}")
            if "oss-site-header" not in fixture_text or "oss-site-footer" not in fixture_text:
                errors.append("fixture 缺少页头/页脚")
            toc_anchors = re.findall(r'class="oss-toc-links".*?</div>', fixture_text, re.S)
            if not toc_anchors or fixture_text.count('href="#oss-overview"') < 2:
                errors.append("fixture TOC 缺失")
    return {
        "ok": not errors, "pages": pages, "title_max": title_max,
        "description_max": description_max, "process_phrase_hits": phrase_hits[:30],
        "raw_summary_full_leaks": raw_leaks[:30],
        "errors": errors[:100], "error_count": len(errors), "fixture": fixture,
    }


def check_registry(check_generated: bool = True, check_built_pages: bool = True) -> dict:
    categories, scenarios, libs, overrides, exemptions = registry_data()
    errors = repository_url_fixture_errors()
    warnings = []
    counts = {
        "categories": len(categories), "scenarios": len(scenarios), "libs": len(libs),
        "built": sum(bool(x.get("built")) for x in libs),
        "active_scenarios": sum(bool(x.get("build_page")) for x in scenarios),
    }
    for name, expected in EXPECTED_COUNTS.items():
        if counts[name] != expected:
            errors.append(f"{name} 数量应为 {expected}，实际 {counts[name]}")

    cat_ids = [x.get("id") for x in categories if isinstance(x, dict)]
    scenario_ids = [x.get("id") for x in scenarios if isinstance(x, dict)]
    lib_ids = [x.get("id") for x in libs if isinstance(x, dict)]
    for label, values in (("category", cat_ids), ("scenario", scenario_ids), ("lib", lib_ids)):
        duplicate = sorted({x for x in values if values.count(x) > 1})
        if duplicate:
            errors.append(f"{label} id 重复: {', '.join(map(str, duplicate[:20]))}")
    if len(set(scenario_ids)) != len(scenario_ids):
        errors.append("scenario id 必须全局唯一")

    cat_map = {x.get("id"): x for x in categories if isinstance(x, dict)}
    scenario_map = {(x.get("l1"), x.get("id")): x for x in scenarios if isinstance(x, dict)}
    global_scenario_map = {x.get("id"): x for x in scenarios if isinstance(x, dict)}
    actual_counts = Counter((x.get("l1"), x.get("l2")) for x in libs if isinstance(x, dict))
    actual_cat_counts = Counter(x.get("l1") for x in libs if isinstance(x, dict))

    for cat in categories:
        cid = cat.get("id")
        if not cat.get("name") or not cat.get("desc"):
            errors.append(f"category 缺少 name/desc: {cid}")
        if cat.get("status") != "active":
            errors.append(f"category 非 active: {cid}")
        if cat.get("lib_count") != actual_cat_counts[cid]:
            errors.append(f"category lib_count 不一致: {cid} registry={cat.get('lib_count')} actual={actual_cat_counts[cid]}")
        child_count = sum(1 for s in scenarios if s.get("l1") == cid)
        if cat.get("scenario_count") != child_count:
            errors.append(f"category scenario_count 不一致: {cid}")

    for scenario in scenarios:
        key = (scenario.get("l1"), scenario.get("id"))
        sid = scenario.get("id")
        if scenario.get("l1") not in cat_map:
            errors.append(f"scenario l1 外键无效: {sid} -> {scenario.get('l1')}")
        if not scenario.get("name"):
            errors.append(f"scenario 缺少 name: {sid}")
        if scenario.get("lib_count") != actual_counts[key]:
            errors.append(f"scenario lib_count 不一致: {key} registry={scenario.get('lib_count')} actual={actual_counts[key]}")
        expected_build = actual_counts[key] >= 5
        if bool(scenario.get("build_page")) != expected_build:
            errors.append(f"scenario build_page 与门槛不一致: {key}")
        if not isinstance(scenario.get("aliases"), list):
            errors.append(f"scenario aliases 必须为 list: {sid}")

    for key in SMALL_SCENARIOS:
        scenario = scenario_map.get(key)
        if scenario is None:
            errors.append(f"缺少小场景: {key}")
        elif scenario.get("build_page") is not False:
            errors.append(f"小场景不得建独立页: {key}")

    for lib in libs:
        lid = lib.get("id")
        if not lib.get("repo"):
            errors.append(f"lib repo 为空: {lid}")
        if not lib.get("module"):
            errors.append(f"module 为空: {lid}")
        if not lib.get("license"):
            errors.append(f"license 为空: {lid}")
        parsed = urlparse(str(lib.get("url", "")))
        if parsed.scheme not in {"https", "http"} or not parsed.netloc:
            errors.append(f"url 无效: {lid} -> {lib.get('url')}")
        elif (parsed.hostname or "").lower() in {"github.com", "www.github.com"}:
            parts = [part for part in parsed.path.split("/") if part]
            if len(parts) != 2:
                errors.append(f"GitHub 上游仓库必须为 owner/repo 根地址: {lid} -> {lib.get('url')}")
        if str(lib.get("module", "")).startswith("github.com/") and str(lib.get("url", "")).startswith("https://github.com/"):
            module_parts = [p for p in str(lib["module"]).split("/") if p]
            url_parts = [p for p in urlparse(str(lib["url"])).path.split("/") if p]
            if len(module_parts) >= 3 and len(url_parts) == 2 and [p.lower() for p in module_parts[1:3]] != [p.lower() for p in url_parts[:2]]:
                # Renames, forks and custom module paths are common; they need
                # upstream adjudication and must not block URL-shape fixes.
                warnings.append(f"module 与 GitHub 仓库 owner/repo 不一致（待回源）: {lid}")
        if (lib.get("l1"), lib.get("l2")) not in scenario_map:
            errors.append(f"l1/l2 外键无效: {lid} -> {lib.get('l1')}/{lib.get('l2')}")
        if lib.get("confidence") not in {"高", "中", "待复核"}:
            errors.append(f"confidence 非中文标准值: {lid} -> {lib.get('confidence')}")
        size = lib.get("size_mb")
        if size is not None and (not isinstance(size, (int, float)) or isinstance(size, bool) or size < 0):
            errors.append(f"size_mb 必须为非负数或 null: {lid}")
        if not isinstance(lib.get("related"), list):
            errors.append(f"related 必须为 list: {lid}")
        for field in ("capabilities", "use_cases", "boundaries"):
            if not isinstance(lib.get(field), list):
                errors.append(f"{field} 必须为 list: {lid}")
        if not isinstance(lib.get("evidence"), dict):
            errors.append(f"evidence 必须为 object: {lid}")
        if "source_summary" in lib or "size_mb_raw" in lib:
            errors.append(f"公开注册表含原始过程/原始体积字段: {lid}")
        if str(lib.get("summary") or "").strip():
            actual_summary = str(lib["summary"]).strip()
            approved = False
            for override in overrides:
                if not isinstance(override, dict) or (override.get("id") or override.get("key")) != lid:
                    continue
                if not (override.get("editor") and override.get("reason") and override.get("date")):
                    continue
                fields = override.get("fields") if isinstance(override.get("fields"), dict) else override
                if str(fields.get("summary") or "").strip() == actual_summary:
                    approved = True
                    break
            if not approved:
                errors.append(f"公开 summary 与已审核 overrides 值不一致: {lid}")

    content_stats = {"fallback": 0, "selected": 0, "process_hits": []}
    cat_name_map = {x.get("id"): x.get("name") for x in categories if isinstance(x, dict)}
    scenario_name_map = {(x.get("l1"), x.get("id")): x.get("name") for x in scenarios if isinstance(x, dict)}
    for lib in libs:
        text, fallback = public_summary_info(
            lib, 220, cat_name_map.get(lib.get("l1"), ""),
            scenario_name_map.get((lib.get("l1"), lib.get("l2")), ""),
        )
        content_stats["fallback" if fallback else "selected"] += 1
        for phrase in PUBLIC_PROCESS_PHRASES:
            if phrase in text:
                content_stats["process_hits"].append({"id": lib.get("id"), "phrase": phrase})
                errors.append(f"公开摘要含过程措辞: {lib.get('id')} -> {phrase}")

    lib_map = {x.get("id"): x for x in libs if isinstance(x, dict)}
    active_exemptions = set()
    exemption_targets = set()
    for index, item in enumerate(exemptions):
        if not isinstance(item, dict):
            errors.append(f"exemption[{index}] 必须为 object")
            continue
        for field in ("reason", "editor", "date"):
            if not str(item.get(field, "")).strip():
                errors.append(f"exemption[{index}] 缺少 {field} 留痕")
        target = item.get("lib") or item.get("target_id") or item.get("id")
        check_name = item.get("check") or item.get("metric") or "built_page_exists"
        if target:
            exemption_targets.add((check_name, target))
        if item.get("active", True):
            active_exemptions.add((check_name, target))

    for index, item in enumerate(overrides):
        if not isinstance(item, dict):
            errors.append(f"override[{index}] 必须为 object")
            continue
        target = item.get("id") or item.get("key")
        if target not in lib_map:
            errors.append(f"override[{index}] 目标不存在: {target}")
        fields = item.get("fields") if isinstance(item.get("fields"), dict) else item
        for field in ("l1", "l2"):
            if field in fields:
                errors.append(f"override {target} 不得单独修改 {field}；必须同时提供 l1/l2") if not all(k in fields for k in ("l1", "l2")) else None
        if "l1" in fields and "l2" in fields:
            scenario = next((s for s in scenarios if s.get("l1") == fields["l1"] and s.get("id") == fields["l2"]), None)
            if not scenario:
                errors.append(f"override {target} 分类外键无效: {fields['l1']}/{fields['l2']}")
        if "alternative_of" in fields and fields["alternative_of"] and fields["alternative_of"] not in lib_map:
            errors.append(f"override {target} alternative_of 目标不存在: {fields['alternative_of']}")
        if "moved_from" in fields and fields["moved_from"]:
            old_rel = str(fields["moved_from"])
            if not old_rel.startswith("oss/l/") or not old_rel.endswith(".html") or ".." in Path(old_rel).parts:
                errors.append(f"override {target} moved_from 必须是安全的 oss/l/**/*.html 路径")
            elif old_rel == library_rel(lib_map[target]):
                errors.append(f"override {target} moved_from 不能等于当前路径")
        for field in ("editor", "reason", "date"):
            if not str(item.get(field, "")).strip():
                errors.append(f"override {target} 缺少 {field} 留痕")
        if item.get("date") and not re.match(r"^\d{4}-\d{2}-\d{2}$", str(item.get("date"))):
            errors.append(f"override {target} date 应为 YYYY-MM-DD")

    missing_built = 0
    waived_missing = 0
    built_present = 0
    for lib in libs:
        if not lib.get("built"):
            continue
        rel = library_rel(lib)
        path = ROOT / rel
        if path.exists():
            built_present += 1
            continue
        missing_built += 1
        if ("built_page_exists", lib.get("id")) in active_exemptions:
            waived_missing += 1
            warnings.append(f"built 页缺失已豁免: {lib.get('id')}")
        else:
            if check_built_pages:
                errors.append(f"built=true 但页面不存在: {rel}")

    alias_paths = {
        str(fields.get("moved_from"))
        for item in overrides if isinstance(item, dict)
        for fields in [item.get("fields") if isinstance(item.get("fields"), dict) else item]
        if fields.get("moved_from")
    }
    for detail_path in (OSS_DIR / "l").glob("*/*.html") if (OSS_DIR / "l").exists() else []:
        rel_detail = detail_path.relative_to(ROOT).as_posix()
        matching = next((x for x in libs if ROOT / library_rel(x) == detail_path), None)
        if matching is None and rel_detail not in alias_paths:
            errors.append(f"发现未注册的库详情产物: {rel_detail}")

    for check_name, target in active_exemptions:
        if check_name == "built_page_exists" and target not in lib_map:
            errors.append(f"exemption 目标库不存在: {target}")

    # 恒等式：built 总数 = 已存在 + 缺失；缺失 = 普通错误 + 有效豁免。
    missing_errors = sum(1 for x in errors if x.startswith("built=true 但页面不存在:"))
    identity = {
        "built_total": counts["built"],
        "built_present": built_present,
        "missing_built": missing_built,
        "missing_errors": missing_errors,
        "waived_missing": waived_missing,
        "holds": (
            counts["built"] == built_present + missing_built
            and missing_built == missing_errors + waived_missing
        ),
    }
    if not identity["holds"] and check_built_pages:
        errors.append("exemptions/built 页面数量恒等式不成立")

    html_report = check_generated_html(include_fixture=False, libs=libs) if check_generated else {
        "ok": True, "title_max": 0, "description_max": 0, "pages": 0,
        "process_phrase_hits": [], "errors": [], "error_count": 0,
    }
    if check_generated and not html_report["ok"]:
        errors.extend(html_report["errors"])
    return {
        "ok": not errors,
        "counts": counts,
        "errors": errors,
        "warnings": warnings,
        "content_sanitization": content_stats,
        "seo_limits": {
            "title_max": html_report["title_max"], "title_limit": 60,
            "description_max": html_report["description_max"], "description_limit": 120,
            "pages_checked": html_report["pages"], "ok": html_report["ok"],
        },
        "generated_html": {k: v for k, v in html_report.items() if k not in {"errors", "ok"}},
        "exemption_identity": identity,
        "overrides": len(overrides),
        "exemptions": len(exemptions),
    }


def lib_sort_key(lib: dict):
    return (str(lib.get("repo", "")).lower(), lib.get("source_seq", 0))


def library_rel(lib: dict) -> str:
    return f"oss/l/{lib['l1']}/{lib['id']}.html"


def canonical_for(rel_path: str) -> str:
    path = rel_path.replace("\\", "/")
    if path.endswith("/index.html"):
        path = path[:-10]
    elif path == "oss/index.html":
        path = "oss/"
    return f"{SITE_ORIGIN}/{path}"


def page_url(rel_path: str) -> str:
    path = rel_path.replace("\\", "/")
    if path.endswith("/index.html"):
        path = path[:-10]
    elif path == "oss/index.html":
        path = "oss/"
    return f"{SITE_ORIGIN}/{path}"


def relative_href(from_rel: str, to_rel: str) -> str:
    start = (ROOT / from_rel).parent
    target = ROOT / to_rel
    value = Path(__import__("os").path.relpath(target, start)).as_posix()
    return value


def portal_config() -> dict:
    path = DATA_DIR / "portal.json"
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    return {"release_state": "preview", "public_nav": False, "public_search": False}


def preview_enabled() -> bool:
    config = portal_config()
    return config.get("release_state") in {"preview", "hidden"} and config.get("public_nav") is not True


def preview_href(href: str, from_rel: str) -> str:
    """preview 仅用于站内验收链接；canonical/sitemap 永不调用此函数。"""
    if not preview_enabled():
        return href
    path, sep, fragment = href.partition("#")
    if not path or path.startswith(("http://", "https://", "mailto:", "tel:", "javascript:")):
        return href
    target_path = ((ROOT / from_rel).parent / path).resolve()
    try:
        target_path.relative_to(ROOT.resolve())
    except ValueError:
        return href
    if target_path.suffix and target_path.suffix != ".html":
        return href
    if "oss_preview=1" in path:
        return href
    return path + ("&" if "?" in path else "?") + "oss_preview=1" + (sep + fragment if sep else "")


def decorate_internal_preview_links(html_text: str, from_rel: str) -> str:
    """统一处理正文静态 href；不改 data-* 候选、canonical、资源或外部链接。"""
    if not preview_enabled():
        return html_text

    def repl(match: re.Match) -> str:
        prefix, href, suffix = match.group(1), match.group(2), match.group(3)
        return prefix + preview_href(href, from_rel) + suffix

    return re.sub(r'(\bhref=")([^"]+)(")', repl, html_text)


PROCESS_MARKERS = re.compile(
    r"构建(?:失败|通过|复核|未通过|结果)?|go\s+build|子包(?:导入|构建)|导入通过|"
    r"许可(?:证)?(?:实读|实证|核验|复核|迁移|为|字段|记录)|^(?:许可|许可证).{0,8}(?:实读|实证|核验|复核)|"
    r"LICENSE|三证|双证|证据链补齐|"
    r"依赖(?:树|检查|核验|通过|实证|扫描|状况)|^(?:依赖树|依赖检查)|"
    r"体积|zip\s*\d|SHA(?:256)?|核验|实测|复测|联网复测|测试通过|"
    r"路径修正|仓库改名|纠偏|路径恢复|继任实现恢复|恢复（不新增|复核审计|去重|备选|批次|本轮|四账|"
    r"旧(?:查询|记录|版本|仓库|行|目标|数据)|第[一二三四五六七八九十]+目标|第[一二三四五六七八九十]+实现|"
    r"不新增|无新增|欠登记|补登|独立格|格主|格式格|RQ-[A-Z]|同能力|历史欠|"
    r"推荐[·•]\s*待|待完善|待补|白转|由白转|质量(?:分级|标签).{0,6}(?:调整|变更)|"
    r"根目录无\s*Go\s*包|根包无|根包为|入口\s*\S*\s*子包|真实\s*PKM|\d+\s*断言|"
    r"^映射|^但|^取\s|^不是|不是证书链|可导入|编译(?:仅|通过|失败|成功|错误|环境)|"
    r"上游.{0,12}测试|无上游测试|无测试|测试(?:因|需|环境|结果|失败|通过)|"
    r"集成测试|环境性|FAIL\b|timeout|dial\s|模块缓存|"
    r"新增(?:\s*[:：]|编号|行|记录|目标|版本)?|修复(?:\s*[:：]|原|构建)?|"
    r"修正(?:\s*[:：]|原|路径|许可)?|上线|伪版本|release\s+v?\d|"
    r"^(?:v?\d+\.\d+(?:\.\d+)?|seq\s*[:：]|第[一二三四五六七八九十]+目标|"
    r"未纳入|公开\s*pkg|旧\S*(?:恢复|纠偏)|版本/构建)",
    re.I,
)
CAPABILITY_MARKERS = re.compile(
    r"提供|支持|实现|用于|用来|负责|封装|解析|编码|解码|转换|生成|校验|"
    r"管理|检索|查询|采集|处理|计算|渲染|传输|通信|协议|格式|标准|"
    r"数据库|中间件|客户端|服务端|框架|工具包|库\b|SDK|API|"
    r"映射|场景|加解密|加密|认证|授权|调度|监控|存储|压缩|测试",
    re.I,
)
PROCESS_RESULT = re.compile(
    r"通过|失败|正确|成功|得到|返回|命中|一致|实测|验证|pass\b|"
    r"\d+(?:\.\d+)?\s*(?:B|KB|MB|GB|Hz|ms|s\b|项|层|帧|步|条|个)",
    re.I,
)


def truncate_text(text: str, limit: int) -> str:
    text = re.sub(r"\s+", " ", text or "").strip()
    if len(text) <= limit:
        return text
    if limit <= 1:
        return text[:limit]
    cut = text[:limit - 1]
    # 尽量在标点或空格处收尾，避免留下半句过程记录。
    boundary = max(cut.rfind("。"), cut.rfind("；"), cut.rfind("，"), cut.rfind(" "))
    if boundary >= max(8, int(limit * 0.65)):
        cut = cut[:boundary]
    return cut.rstrip("，,；;：:、（( ") + "…"


def summary_segments(raw: str) -> list[str]:
    text = re.sub(r"\s+", " ", raw or "").strip()
    if not text:
        return []
    parts = re.split(r"[\n\r。！？!?；;｜|]+", text)
    segments = []
    for part in parts:
        value = part.strip(" \t·•—-")
        # 源表常用括号承接上一过程句；独立分句后括号残片不适合公开。
        value = re.sub(r"^[（(]\s*", "", value)
        value = re.sub(r"\s*[）)]$", "", value)
        if value:
            segments.append(value)
    return segments


def is_process_segment(segment: str) -> bool:
    if PROCESS_MARKERS.search(segment):
        return True
    # “测试库/断言库/用于测试”是用途；只有结果型表述才视为过程。
    if PROCESS_RESULT.search(segment) and re.search(r"实测|验证|通过|正确|成功|返回|命中|roundtrip", segment, re.I):
        return True
    if re.match(r"^(?:v?\d+\.\d+|Go\d|20\d{2}[-/年])", segment, re.I):
        return True
    return False


def public_summary_info(lib: dict, limit: int = 150, cat_name: str = "", scenario_name: str = "") -> tuple[str, bool]:
    """返回公开摘要及是否使用分类兜底。"""
    override = str(lib.get("summary") or "").strip()
    selected = []
    # 只有经 overrides 审核写入的 summary 才公开；未审核源说明一律不自动提炼。
    for segment in summary_segments(override) if override else []:
        if is_process_segment(segment) or PROCESS_RESULT.search(segment):
            continue
        if len(segment) < 8 or re.match(r"^(?:无|但|而|非|不是|未|当前无|仅)", segment):
            continue
        selected.append(segment)
        if len(selected) == 2:
            break
    used_fallback = not selected
    if selected:
        text = "；".join(selected)
    else:
        repo = lib.get("repo") or lib.get("id") or "该项目"
        category = cat_name or lib.get("l1") or "开源"
        scenario = scenario_name or lib.get("l2") or "相关"
        module = lib.get("module") or "未记录模块路径"
        text = f"{repo} 是 {category} / {scenario} 场景下的 Go 开源库，模块路径为 {module}。"
    return truncate_text(text, limit), used_fallback


def public_summary(lib: dict, limit: int = 150, cat_name: str = "", scenario_name: str = "") -> str:
    text, _used_fallback = public_summary_info(lib, limit, cat_name, scenario_name)
    return text


def seo_title(text: str) -> str:
    return truncate_text(text, 60)


def seo_description(text: str) -> str:
    return truncate_text(text, 120)


def badge(text: str, kind: str = "") -> str:
    class_name = "oss-badge" + (f" oss-badge-{kind}" if kind else "")
    return f'<span class="{class_name}">{e(text)}</span>'


def shell_page(
    *, rel_path: str, title: str, description: str, body_class: str,
    h1: str, crumbs: list[tuple[str, str | None]], content: str,
    json_ld: list[dict] | None = None, include_search_index: bool = True,
    body_attrs: str = "",
) -> str:
    title = seo_title(title)
    description = seo_description(description)
    prefix = relative_href(rel_path, "index.html")[:-10]  # index.html 长度
    # 上面的切片保留目录前缀，例如 ../../；OSS 首页另行计算。
    oss_home = relative_href(rel_path, "oss/index.html")
    search_href = prefix + "search.html"
    home_href = prefix + "index.html"
    tools_href = home_href + "#tool-sets"
    oss_nav_href = preview_href(oss_home, rel_path)
    home_preview_href = preview_href(home_href, rel_path)
    search_preview_href = preview_href(search_href, rel_path)
    is_oss_home = rel_path == "oss/index.html"
    is_oss_content = rel_path.startswith("oss/")
    is_search = rel_path == "search.html"
    scripts = ""
    index_path = ASSETS_DIR / "search-index-oss.js"
    index_version = hashlib.sha256(index_path.read_bytes()).hexdigest()[:12] if index_path.exists() else "0"
    search_script_path = ASSETS_DIR / "oss-search.js"
    search_version = hashlib.sha256(search_script_path.read_bytes()).hexdigest()[:12] if search_script_path.exists() else "0"
    portal_entry_path = ASSETS_DIR / "oss-portal-entry.js"
    portal_entry_version = hashlib.sha256(portal_entry_path.read_bytes()).hexdigest()[:12] if portal_entry_path.exists() else "0"
    oss_css_path = ASSETS_DIR / "oss.css"
    oss_css_version = hashlib.sha256(oss_css_path.read_bytes()).hexdigest()[:12] if oss_css_path.exists() else "0"
    if include_search_index:
        scripts += f'<script src="{e(prefix)}assets/search-index-oss.js?v={index_version}" defer></script>\n'
    scripts += f'<script src="{e(prefix)}assets/oss-search.js?v={search_version}" defer></script>'
    scripts += f'\n<script src="{e(prefix)}assets/oss-portal-entry.js?v={portal_entry_version}" defer></script>'
    crumb_items = []
    for name, href in crumbs:
        if href:
            crumb_items.append(f'<li><a href="{e(preview_href(href, rel_path))}">{e(name)}</a></li>')
        else:
            crumb_items.append(f'<li aria-current="page">{e(name)}</li>')
    structured = "\n".join(
        '<script type="application/ld+json">' + compact_json(data) + "</script>"
        for data in (json_ld or [])
    )
    page_html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,">
<title>{e(title)}</title>
<meta name="description" content="{e(description)}">
<meta name="robots" content="noindex,nofollow">
<link rel="canonical" href="{e(canonical_for(rel_path))}">
<meta property="og:type" content="website">
<meta property="og:locale" content="zh_CN">
<meta property="og:site_name" content="小凝 AI 工具集">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(description)}">
<meta property="og:url" content="{e(canonical_for(rel_path))}">
<meta property="og:image" content="{SITE_ORIGIN}/legacy/assets/og-cover.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="675">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{SITE_ORIGIN}/legacy/assets/og-cover.jpg">
<meta name="twitter:title" content="{e(title)}">
<meta name="twitter:description" content="{e(description)}">
<link rel="stylesheet" href="{e(prefix)}assets/xn-ds.css">
<link rel="stylesheet" href="{e(prefix)}assets/tool-page.css">
<link rel="stylesheet" href="{e(prefix)}assets/oss.css?v={oss_css_version}">
{structured}
</head>
<body class="oss-page {e(body_class)}" {body_attrs}>
<header class="top oss-site-header">
  <div class="wrap oss-wrap oss-header-inner">
    <a class="brand oss-brand" href="{e(home_preview_href)}">小凝 AI 工具集</a>
    <nav class="oss-nav" aria-label="主导航">
      <a href="{e(preview_href(tools_href, rel_path))}">工具</a>
      <a href="{e(oss_nav_href)}"{' aria-current="page"' if is_oss_content else ''}>开源库</a>
      <a href="{e(search_preview_href)}"{' aria-current="page"' if is_search else ''}>搜索</a>
    </nav>
  </div>
</header>
<main class="wrap oss-wrap oss-main">
  <nav class="oss-breadcrumb" aria-label="面包屑"><ol>{''.join(crumb_items)}</ol></nav>
{content}
</main>
<footer class="oss-site-footer">
  <div class="wrap oss-wrap">
    {AUTHOR_HTML}
    <p class="oss-footer-links"><a href="{e(home_preview_href)}">返回主站</a><a href="{e(oss_nav_href)}">开源库首页</a><a href="{e(search_preview_href)}">搜索</a></p>
    <p class="oss-muted">静态页面，无账号、无统计脚本，不收集搜索词；仓库外链将前往第三方网站。内容持续核验中，暂不参与搜索引擎索引。</p>
  </div>
</footer>
{scripts}
</body>
</html>
"""
    head, sep, body_html = page_html.partition("</head>")
    return head + sep + decorate_internal_preview_links(body_html, rel_path)


def lib_meta(lib: dict, include_confidence: bool = True) -> str:
    bits = [badge(lib.get("license") or "许可待核验", "license")]
    if lib.get("quality_tier"):
        bits.append(badge(lib["quality_tier"], "quality"))
    if include_confidence and lib.get("confidence"):
        bits.append(badge("置信度：" + lib["confidence"], "muted"))
    if lib.get("built") and lib.get("content_tier"):
        bits.append(badge("内容级别：" + lib["content_tier"], "muted"))
    return '<div class="oss-badges">' + "".join(bits) + "</div>"


def render_lib_card(lib: dict, current_rel: str, cat_name: str = "", scenario_name: str = "") -> str:
    name = lib.get("name") or lib["repo"]
    summary = public_summary(lib, 150, cat_name, scenario_name)
    if lib.get("built"):
        detail_href = e(relative_href(current_rel, library_rel(lib)))
        title = f'<a href="{detail_href}">{e(name)}</a>'
        action = f'<a class="oss-text-link" href="{detail_href}">查看说明书</a>'
    else:
        title = f'<span class="oss-lib-name">{e(name)}</span>'
        action = '<span class="oss-building">页面建设中，可先查看仓库</span>'
    search_text = (name + " " + lib.get("module", "") + " " + summary).lower()
    return f"""<article class="oss-lib-card" id="oss-lib-{e(lib['id'])}" data-oss-lib-id="{e(lib['id'])}" data-oss-search-text="{e(search_text)}">
  <div class="oss-lib-card-head"><h3>{title}</h3>{lib_meta(lib)}</div>
  <p class="oss-lib-summary">{e(summary)}</p>
  <p class="oss-lib-module"><code>{e(lib.get('module', ''))}</code></p>
  <div class="oss-lib-actions">{action}<a href="{e(lib['url'])}" target="_blank" rel="noopener">查看仓库<span class="oss-sr-only">（新窗口）</span></a></div>
</article>"""


def scenario_url(l1: dict, scenario: dict, current_rel: str) -> str:
    if scenario.get("build_page"):
        return relative_href(current_rel, f"oss/c/{l1['id']}/{scenario['id']}/index.html")
    return relative_href(current_rel, f"oss/c/{l1['id']}/index.html") + f"#oss-scenario-{scenario['id']}"


def render_portal(categories, scenarios, libs) -> str:
    rel = "oss/index.html"
    built = sum(bool(x.get("built")) for x in libs)
    config = portal_config()
    kicker = "开源库目录 · 预览" if config.get("release_state") != "public" else "开源代码工具说明书"
    cards = []
    for cat in categories:
        href = relative_href(rel, f"oss/c/{cat['id']}/index.html")
        cards.append(f"""<article class="oss-category-card">
  <a class="oss-category-link" href="{e(href)}">
    <span class="oss-category-name">{e(cat['name'])}</span>
    <span class="oss-category-desc">{e(cat['desc'])}</span>
    <span class="oss-category-count"><strong>{cat['lib_count']}</strong> 个库 · <strong>{cat['scenario_count']}</strong> 个场景</span>
  </a>
</article>""")
    content = f"""
<header class="oss-hero">
  <p class="oss-kicker">{e(kicker)}</p>
  <h1>先判断是否适合，再打开仓库</h1>
  <p class="oss-lead">覆盖 {len(libs)} 个 Go 开源库，按 {len(categories)} 个技术大类、{len(scenarios)} 个使用场景组织。许可证、质量分级与仓库入口集中呈现；已完成的说明书会逐步补充能力、安装、证据与边界。</p>
  <form class="oss-search" id="oss-search-form" role="search">
    <label class="oss-sr-only" for="oss-search-input">搜索全部开源库、分类或场景</label>
    <input id="oss-search-input" name="q" type="search" autocomplete="off" placeholder="搜索全部库、分类或场景" aria-controls="oss-search-results">
    <button type="submit">搜索</button>
  </form>
  <p class="oss-search-hint" id="oss-search-status" aria-live="polite">已索引 {len(libs)} 个库与全部分类/场景；{built} 个已有独立说明书，其余结果定位到分类中的库卡。</p>
  <div class="oss-search-results" id="oss-search-results" hidden></div>
  <dl class="oss-stats">
    <div><dt>库条目</dt><dd>{len(libs)}</dd></div>
    <div><dt>技术分类</dt><dd>{len(categories)}</dd></div>
    <div><dt>使用场景</dt><dd>{len(scenarios)}</dd></div>
    <div><dt>已完成说明书</dt><dd>{built}</dd></div>
  </dl>
</header>
<section class="oss-section" id="oss-categories" aria-labelledby="oss-categories-title">
  <div class="oss-section-head"><h2 id="oss-categories-title">按技术分类浏览</h2><p class="oss-muted">不足 5 个库的场景保留在大类页内，不单独拆页。</p></div>
  <div class="oss-category-grid">{''.join(cards)}</div>
</section>
<section class="oss-section oss-notes" aria-labelledby="oss-data-notes-title">
  <h2 id="oss-data-notes-title">计数、质量与许可说明</h2>
  <div class="oss-note-grid">
    <article><h3>数字来自注册表</h3><p>{len(libs)} 是建页主集条目数，不是已完成详情页数。当前 {built} 个库有独立说明书，其余条目标记为“建设中”，可直接访问上游仓库。</p></article>
    <article><h3>质量分级如何看</h3><p>优选、推荐、可用等标签沿用源目录，用于排序和初筛，不等同于安全审计、性能 benchmark 或生产可用性承诺。</p></article>
    <article><h3>许可证需回源复核</h3><p>许可字段来自目录元数据，可能随上游版本变化。正式引入前请阅读仓库 LICENSE、依赖许可证及你的使用方式；本页不构成法律意见。</p></article>
  </div>
</section>
"""
    json_ld = [{
        "@context": "https://schema.org", "@type": "CollectionPage",
        "name": "开源代码工具说明书", "description": "按技术分类浏览 Go 开源库与说明书",
        "url": page_url(rel), "inLanguage": "zh-CN",
        "isPartOf": {"@type": "WebSite", "name": "小凝 AI 工具集", "url": SITE_ORIGIN + "/"},
        "mainEntity": {"@type": "ItemList", "numberOfItems": len(categories), "itemListElement": [
            {"@type": "ListItem", "position": i, "name": c["name"], "url": page_url(f"oss/c/{c['id']}/index.html")}
            for i, c in enumerate(categories, 1)
        ]},
    }]
    return shell_page(
        rel_path=rel, title=f"开源代码工具说明书 · {len(libs)} 个 Go 库目录 | 小凝 AI",
        description=f"按 {len(categories)} 个技术分类、{len(scenarios)} 个场景浏览 {len(libs)} 个 Go 开源库，查看许可证、质量分级、安装模块与已建说明书。",
        body_class="oss-home", h1="开源代码工具说明书", crumbs=[("首页", relative_href(rel, "index.html")), ("开源库", None)],
        content=content, json_ld=json_ld, include_search_index=True,
    )


def render_l1(cat: dict, scenarios, libs) -> str:
    rel = f"oss/c/{cat['id']}/index.html"
    cat_libs = [x for x in libs if x.get("l1") == cat["id"]]
    by_scenario = defaultdict(list)
    for lib in cat_libs:
        by_scenario[lib["l2"]].append(lib)
    nav = []
    sections = []
    for scenario in scenarios:
        if scenario["l1"] != cat["id"]:
            continue
        href = scenario_url(cat, scenario, rel)
        nav.append(f'<a class="oss-chip" href="{e(href)}">{e(scenario["name"])} <span>{scenario["lib_count"]}</span></a>')
        cards = "".join(
            render_lib_card(x, rel, cat["name"], scenario["name"])
            for x in sorted(by_scenario[scenario["id"]], key=lib_sort_key)
        )
        page_link = ""
        if scenario.get("build_page"):
            scenario_page = f"oss/c/{cat['id']}/{scenario['id']}/index.html"
            page_link = f'<a class="oss-text-link" href="{e(relative_href(rel, scenario_page))}">打开独立场景页</a>'
        else:
            page_link = badge("不足 5 条，暂不拆页", "muted")
        sections.append(f"""<section class="oss-section oss-scenario-group" id="oss-scenario-{e(scenario['id'])}" aria-labelledby="oss-title-{e(scenario['id'])}">
  <div class="oss-section-head"><div><p class="oss-kicker">{scenario['lib_count']} 个库</p><h2 id="oss-title-{e(scenario['id'])}">{e(scenario['name'])}</h2></div>{page_link}</div>
  <div class="oss-lib-grid">{cards}</div>
</section>""")
    content = f"""
<header class="oss-hero oss-hero-compact">
  <p class="oss-kicker"><a href="{e(relative_href(rel, 'oss/index.html'))}">开源库目录</a> / {cat['lib_count']} 个库</p>
  <h1>{e(cat['name'])}</h1>
  <p class="oss-lead">{e(cat['desc'])}。本页按场景列出全部 {cat['lib_count']} 个库；未建详情的条目可直接前往上游仓库。</p>
  <div class="oss-filter-row"><label for="oss-lib-filter">筛选本页库</label><input id="oss-lib-filter" type="search" placeholder="输入仓库名、模块或关键词" data-oss-filter aria-controls="oss-lib-list-{e(cat['id'])}"><span class="oss-muted" id="oss-filter-status" aria-live="polite"></span></div>
</header>
<nav class="oss-chip-list" aria-label="本类场景">{''.join(nav)}</nav>
<div id="oss-lib-list-{e(cat['id'])}" data-oss-filter-container>{''.join(sections)}</div>
<div class="oss-empty-state" id="oss-filter-empty" hidden><h2>没有匹配的库</h2><p>试试更短的仓库名或模块关键词，也可以清除筛选后浏览全部场景。</p><button type="button" data-oss-filter-reset>清除筛选</button><a href="{e(relative_href(rel, 'oss/index.html#oss-categories'))}">返回全部分类</a></div>
"""
    item_list = [x for x in sorted(cat_libs, key=lib_sort_key)]
    json_ld = [{
        "@context": "https://schema.org", "@type": "CollectionPage", "name": cat["name"],
        "description": cat["desc"], "url": page_url(rel), "inLanguage": "zh-CN",
        "breadcrumb": {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "小凝 AI 工具集", "item": SITE_ORIGIN + "/"},
            {"@type": "ListItem", "position": 2, "name": "开源库", "item": page_url("oss/index.html")},
            {"@type": "ListItem", "position": 3, "name": cat["name"], "item": page_url(rel)},
        ]},
        "mainEntity": {"@type": "ItemList", "numberOfItems": len(item_list), "itemListElement": [
            {"@type": "ListItem", "position": i, "name": x["repo"], **({"url": page_url(library_rel(x))} if x.get("built") else {})}
            for i, x in enumerate(item_list, 1)
        ]},
    }]
    crumbs = [
        ("首页", relative_href(rel, "index.html")),
        ("开源库", relative_href(rel, "oss/index.html")),
        (cat["name"], None),
    ]
    return shell_page(
        rel_path=rel, title=f"{cat['name']} · {cat['lib_count']} 个 Go 库 | 开源库说明书",
        description=f"{cat['desc']}。按场景浏览 {cat['lib_count']} 个库的许可证、质量分级、模块路径与仓库入口。",
        body_class="oss-l1", h1=cat["name"], crumbs=crumbs, content=content, json_ld=json_ld,
    )


def render_l2(cat: dict, scenario: dict, siblings, libs) -> str:
    rel = f"oss/c/{cat['id']}/{scenario['id']}/index.html"
    scenario_libs = sorted(libs, key=lib_sort_key)
    cards = "".join(render_lib_card(x, rel, cat["name"], scenario["name"]) for x in scenario_libs)
    cat_href = relative_href(rel, f"oss/c/{cat['id']}/index.html")
    sibling_links = []
    for sib in siblings:
        if sib["id"] == scenario["id"]:
            continue
        href = scenario_url(cat, sib, rel)
        sibling_links.append(f'<a class="oss-chip" href="{e(href)}">{e(sib["name"])}</a>')
    content = f"""
<header class="oss-hero oss-hero-compact">
  <p class="oss-kicker"><a href="{e(cat_href)}">{e(cat['name'])}</a> / 场景页</p>
  <h1>{e(scenario['name'])}</h1>
  <p class="oss-lead">本场景收录 {len(scenario_libs)} 个库。每个条目展示客观分类、许可证与质量标签；标为“建设中”的库暂未生成独立说明书，可先访问上游仓库。</p>
  <div class="oss-hero-actions"><a class="oss-button oss-button-primary" href="{e(cat_href + '#oss-scenario-' + scenario['id'])}">在大类中查看分组</a><a class="oss-button" href="{e(relative_href(rel, 'oss/index.html'))}">全部分类</a></div>
</header>
<nav class="oss-chip-list" aria-label="相邻场景">{''.join(sibling_links)}</nav>
<section class="oss-section" aria-labelledby="oss-libs-title">
  <div class="oss-section-head"><h2 id="oss-libs-title">全部 {len(scenario_libs)} 个库</h2><span class="oss-muted">{sum(bool(x.get('built')) for x in scenario_libs)} 个已有详情</span></div>
  <div class="oss-lib-grid">{cards}</div>
</section>
<section class="oss-empty-state"><h2>没有找到合适的库？</h2><p>返回大类可比较相邻场景，或回到 OSS 首页查看本类全部 {cat['lib_count']} 个条目。</p><a class="oss-text-link" href="{e(cat_href)}">浏览{e(cat['name'])}全部场景与库 →</a></section>
"""
    json_ld = [{
        "@context": "https://schema.org", "@type": "ItemList", "name": scenario["name"],
        "description": f"{cat['name']} / {scenario['name']} 开源库列表",
        "url": page_url(rel), "numberOfItems": len(scenario_libs),
        "itemListElement": [
            {"@type": "ListItem", "position": i, "name": x["repo"], **({"url": page_url(library_rel(x))} if x.get("built") else {"url": x["url"]})}
            for i, x in enumerate(scenario_libs, 1)
        ],
    }, {
        "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "开源库", "item": page_url("oss/index.html")},
            {"@type": "ListItem", "position": 2, "name": cat["name"], "item": page_url(f"oss/c/{cat['id']}/index.html")},
            {"@type": "ListItem", "position": 3, "name": scenario["name"], "item": page_url(rel)},
        ],
    }]
    crumbs = [
        ("首页", relative_href(rel, "index.html")),
        ("开源库", relative_href(rel, "oss/index.html")),
        (cat["name"], cat_href),
        (scenario["name"], None),
    ]
    return shell_page(
        rel_path=rel, title=f"{scenario['name']} · {len(scenario_libs)} 个库 | {cat['name']} | 开源库说明书",
        description=f"浏览{cat['name']}中的{scenario['name']}场景，共 {len(scenario_libs)} 个 Go 开源库，查看模块、许可、质量与仓库入口。",
        body_class="oss-l2", h1=scenario["name"], crumbs=crumbs, content=content, json_ld=json_ld,
    )


def resolve_related(lib: dict, libs, limit: int = 6) -> list[dict]:
    by_id = {x["id"]: x for x in libs}
    selected = []
    seen = {lib["id"]}
    seen_urls = {str(lib.get("url", "")).rstrip("/").lower()}
    for rid in lib.get("related", []):
        candidate = by_id.get(rid)
        if candidate and candidate.get("discovery_hidden") is True:
            continue
        candidate_url = str(candidate.get("url", "")).rstrip("/").lower() if candidate else ""
        if candidate and rid not in seen and candidate_url not in seen_urls:
            selected.append(candidate)
            seen.add(rid)
            seen_urls.add(candidate_url)
    pools = [
        [x for x in libs if x["l1"] == lib["l1"] and x["l2"] == lib["l2"]],
        [x for x in libs if x["l1"] == lib["l1"]],
    ]
    for pool in pools:
        # 只能使用稳定顺序；若按 built 排序，新建一页会改写其它旧详情并破坏 H11。
        ordered = sorted(pool, key=lib_sort_key)
        for candidate in ordered:
            if len(selected) >= limit:
                break
            if candidate.get("discovery_hidden") is True:
                continue
            candidate_url = str(candidate.get("url", "")).rstrip("/").lower()
            if candidate["id"] not in seen and candidate_url not in seen_urls:
                selected.append(candidate)
                seen.add(candidate["id"])
                seen_urls.add(candidate_url)
        if len(selected) >= 4:
            break
    return selected[:limit]


def render_text_list(values, empty_title: str, empty_body: str, source_url: str, scenario_href: str) -> str:
    if values:
        return "<ul>" + "".join(f"<li>{e(x)}</li>" for x in values) + "</ul>"
    return f"""<div class="oss-empty-inline"><p><strong>{e(empty_title)}</strong> {e(empty_body)}</p><p><a href="{e(source_url)}" target="_blank" rel="noopener">到上游仓库核对 README</a>，或<a href="{e(scenario_href)}">返回同场景库列表</a>继续比较。</p></div>"""


def render_library(lib: dict, cat: dict, scenario: dict, libs, rel: str | None = None, fixture: bool = False, cat_names: dict | None = None, scenario_names: dict | None = None) -> str:
    rel = rel or library_rel(lib)
    cat_href = relative_href(rel, f"oss/c/{cat['id']}/index.html")
    scenario_href = relative_href(rel, f"oss/c/{cat['id']}/{scenario['id']}/index.html") if scenario.get("build_page") else cat_href + f"#oss-scenario-{scenario['id']}"
    install = f"go get {lib['module']}"
    summary, used_fallback = public_summary_info(lib, 220, cat["name"], scenario["name"])
    cat_names = cat_names or {}
    scenario_names = scenario_names or {}
    related = resolve_related(lib, libs)
    related_cards = []
    for item in related:
        # HTML 不读取 built：否则其它库建页会改写本页。站内增强由共享 JS 按索引完成。
        detail_href = relative_href(rel, library_rel(item))
        link = (
            f'<a href="{e(item["url"])}" target="_blank" rel="noopener" '
            f'data-oss-related-key="{e(item["id"])}" data-oss-detail-href="{e(detail_href)}">'
            f'{e(item["repo"])}</a>'
        )
        state = "上游仓库 · 有说明书时自动切换站内链接"
        related_summary = public_summary(
            item, 110, cat_names.get(item["l1"], ""),
            scenario_names.get((item["l1"], item["l2"]), ""),
        )
        related_cards.append(f'<li class="oss-related-item"><strong>{link}</strong><span>{e(related_summary)}</span><small>{e(state)}</small></li>')
    more_href = scenario_href
    facts = [
        ("模块路径", lib["module"], True),
        ("实现语言", lib.get("language") or "Go", False),
        ("许可证", lib.get("license") or "待核验", False),
        ("质量标签", lib.get("quality_tier") or "未分级", False),
        ("目录置信度", lib.get("confidence") or "待复核", False),
        ("目录体积", f'{lib["size_mb"]} MB（源目录口径）' if isinstance(lib.get("size_mb"), (int, float)) else "未记录可解析数值", False),
        ("依赖记录", f'{lib.get("dependency")}（源目录字段）' if lib.get("dependency") else "未记录", False),
        ("所属场景", f'{cat["name"]} / {scenario["name"]}', False),
    ]
    fact_html = "".join(
        f'<div class="oss-fact"><dt>{e(k)}</dt><dd>{"<code>" + e(v) + "</code>" if code else e(v)}</dd></div>'
        for k, v, code in facts
    )
    evidence = lib.get("evidence") if isinstance(lib.get("evidence"), dict) else {}
    if evidence:
        evidence_html = "<dl class=\"oss-evidence-list\">" + "".join(
            f"<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>" for k, v in evidence.items()
        ) + "</dl>"
    else:
        evidence_html = """<div class="oss-empty-inline"><p><strong>未记录实测；当前仅有目录元数据。</strong>不能据此声明性能、兼容性、安全性或生产可用性。</p><p>下一步可核对上游 README、测试与 release 记录，再在自己的 Go 版本和目标平台做最小验证。</p></div>"""
    page_description = public_summary(lib, 120, cat["name"], scenario["name"])
    overview_note = (
        "当前仅整理到目录元数据，尚未核验其具体 API 与适用边界。下一步可核对上游 README、模块文档和版本发布记录。"
        if used_fallback else
        "以上为源目录中的用途描述，本站未独立复测；具体 API、版本与维护状态仍需回源核对。"
    )
    toc_items = [
        ("oss-overview", "概述"), ("oss-capabilities", "能力"), ("oss-usecases", "用法"),
        ("oss-quickstart", "安装"), ("oss-evidence", "证据"), ("oss-limits", "限制"),
        ("oss-license", "许可"), ("oss-related", "相关库"), ("oss-source", "来源"),
    ]
    toc_links = "".join(f'<a href="#{anchor}">{e(label)}</a>' for anchor, label in toc_items)
    toc_html = f"""<nav class="oss-toc" aria-label="本页目录">
  <details class="oss-toc-disclosure"><summary>本页目录</summary><div class="oss-toc-links">{toc_links}</div></details>
</nav>"""
    content = f"""
<header class="oss-hero oss-detail-hero">
  <p class="oss-kicker"><a href="{e(cat_href)}">{e(cat['name'])}</a> / <a href="{e(scenario_href)}">{e(scenario['name'])}</a>{' / 临时验收夹具' if fixture else ''}</p>
  <h1>{e(lib['repo'])}</h1>
  <p class="oss-lead">{e(page_description)}</p>
  {lib_meta(lib)}
  <div class="oss-hero-actions"><a class="oss-button oss-button-primary" href="#oss-quickstart">查看安装命令</a><a class="oss-button" href="{e(lib['url'])}" target="_blank" rel="noopener">打开上游仓库</a></div>
</header>
{toc_html}
<div class="oss-detail-layout">
<div class="oss-detail-content">
<section class="oss-section oss-facts" id="oss-facts" aria-labelledby="oss-facts-title">
  <div class="oss-section-head"><h2 id="oss-facts-title">事实速览</h2><span class="oss-muted">目录字段，未替代上游复核</span></div>
  <dl class="oss-fact-grid">{fact_html}</dl>
</section>
<section class="oss-section oss-prose" id="oss-overview" aria-labelledby="oss-overview-title">
  <h2 id="oss-overview-title">这个库解决什么问题</h2>
  <p>{e(summary)}</p>
  <p class="oss-muted">{e(overview_note)}</p>
</section>
<section class="oss-section oss-prose" id="oss-capabilities" aria-labelledby="oss-capabilities-title">
  <h2 id="oss-capabilities-title">能力清单</h2>
  {render_text_list(lib.get('capabilities', []), '能力清单尚未逐仓核验。', '当前没有可公开的已验证能力条目，不根据仓库名称推断功能。', lib['url'], scenario_href)}
</section>
<section class="oss-section oss-prose" id="oss-usecases" aria-labelledby="oss-usecases-title">
  <h2 id="oss-usecases-title">适用场景与用法</h2>
  {render_text_list(lib.get('use_cases', []), '用法与示例尚未整理。', '可先从上游文档的安装、示例和 API 说明开始，并用最小程序验证关键路径。', lib['url'], scenario_href)}
</section>
<section class="oss-section oss-prose" id="oss-quickstart" aria-labelledby="oss-quickstart-title">
  <h2 id="oss-quickstart-title">安装与快速开始</h2>
  <p>在已有 Go 模块的项目中，可先执行以下命令；版本选择与兼容性请以上游 release 为准。</p>
  <div class="oss-command"><code id="oss-install-command">{e(install)}</code><button type="button" data-copy="{e(install)}" aria-describedby="oss-copy-status">复制命令</button></div>
  <p class="oss-copy-status" id="oss-copy-status" role="status" aria-live="polite">复制结果会在这里提示。</p>
  <p class="oss-muted">命令按当前核验的 module 生成；实际安装版本、Go 工具链与依赖以你的 go.mod 和下方证据为准。本页不粘贴完整示例工程，未验证的 API 请查阅上游文档。</p>
</section>
<section class="oss-section oss-prose" id="oss-evidence" aria-labelledby="oss-evidence-title">
  <h2 id="oss-evidence-title">验证证据</h2>
  {evidence_html}
</section>
<section class="oss-section oss-prose" id="oss-limits" aria-labelledby="oss-limits-title">
  <h2 id="oss-limits-title">限制与不适用范围</h2>
  {render_text_list(lib.get('boundaries', []), '尚未记录项目特定边界。', '已知通用限制：未在本页运行示例、未核验最新版本、未覆盖所有 Go 版本与平台；不要把目录标签当作安全或可用性结论。', lib['url'], scenario_href)}
</section>
<section class="oss-section oss-prose" id="oss-license" aria-labelledby="oss-license-title">
  <h2 id="oss-license-title">许可证与使用注意</h2>
  <p>源目录记录的许可证为 <strong>{e(lib.get('license') or '未填写')}</strong>。请结合本页验证证据与上游 LICENSE 复核具体版本；本页不构成法律意见，也未替代全部直接、间接依赖及商用、分发、修改场景的许可审查。</p>
  <p><a class="oss-text-link" href="{e(lib['url'])}" target="_blank" rel="noopener">前往仓库查看 LICENSE 与依赖说明</a>；正式引入前请复核具体版本及全部直接、间接依赖。</p>
</section>
<section class="oss-section" id="oss-related" aria-labelledby="oss-related-title">
  <div class="oss-section-head"><h2 id="oss-related-title">相关开源库</h2><a class="oss-text-link" href="{e(more_href)}">查看同场景全部 {scenario.get('lib_count', 0)} 个库</a></div>
  <ul class="oss-related-grid">{''.join(related_cards)}</ul>
  <p class="oss-muted">相关条目优先来自同一场景，其次来自同一大类。已建说明书的条目会自动切换为站内阅读；其余提供真实仓库外链。</p>
</section>
<section class="oss-section oss-prose" id="oss-source" aria-labelledby="oss-source-title">
  <h2 id="oss-source-title">来源与更新</h2>
  <p>仓库：<a href="{e(lib['url'])}" target="_blank" rel="noopener">{e(lib['repo'])}</a><br>模块：<code>{e(lib['module'])}</code></p>
  <p class="oss-muted">目录记录日期：{e(lib.get('updated_at') or SOURCE_UPDATED_AT)}。信息来自公开仓库与建页目录；如与上游不一致，以仓库当前内容和对应版本许可证为准。</p>
</section>
</div>
<aside class="oss-detail-aside" aria-label="页面章节">
  <div class="oss-toc-desktop oss-toc-sticky"><p>本页目录</p><div class="oss-toc-links">{toc_links}</div></div>
</aside>
</div>
"""
    breadcrumb_json = {
        "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "小凝 AI 工具集", "item": SITE_ORIGIN + "/"},
            {"@type": "ListItem", "position": 2, "name": "开源库", "item": page_url("oss/index.html")},
            {"@type": "ListItem", "position": 3, "name": cat["name"], "item": page_url(f"oss/c/{cat['id']}/index.html")},
            {"@type": "ListItem", "position": 4, "name": lib["repo"], "item": page_url(rel)},
        ],
    }
    software_json = {
        "@context": "https://schema.org", "@type": "SoftwareSourceCode",
        "name": lib["repo"], "description": page_description, "codeRepository": lib["url"],
        "programmingLanguage": "Go", "url": page_url(rel), "inLanguage": "zh-CN",
        "dateModified": lib.get("updated_at") or SOURCE_UPDATED_AT,
        "isPartOf": {"@type": "CollectionPage", "name": "开源代码工具说明书", "url": page_url("oss/index.html")},
    }
    if lib.get("license") and re.match(r"^[A-Za-z0-9.\-+]+$", lib["license"]):
        software_json["license"] = f"https://spdx.org/licenses/{lib['license']}.html"
    crumbs = [
        ("首页", relative_href(rel, "index.html")),
        ("开源库", relative_href(rel, "oss/index.html")),
        (cat["name"], cat_href),
        (scenario["name"], scenario_href),
        (lib["repo"], None),
    ]
    return shell_page(
        rel_path=rel, title=f"{lib['repo']} 安装、能力、证据与许可 | 开源库说明书",
        description=f"{page_description} 查看 Go 模块 {lib['module']} 的安装命令、许可证、验证证据、限制与相关库。",
        body_class="oss-detail", h1=lib["repo"], crumbs=crumbs, content=content,
        json_ld=[software_json, breadcrumb_json],
        body_attrs=f'data-module="{e(lib["module"])}" data-key="{e(lib["id"])}"',
    )


def build_search_index(categories, scenarios, libs, changed) -> None:
    cat_names = {x["id"]: x["name"] for x in categories}
    scenario_names = {(x["l1"], x["id"]): x["name"] for x in scenarios}
    entries = []
    for cat in categories:
        entries.append({
            "type": "category", "name": cat["name"], "desc": cat["desc"],
            "url": f"c/{cat['id']}/index.html", "count": cat["lib_count"],
        })
    for scenario in scenarios:
        url = f"c/{scenario['l1']}/{scenario['id']}/index.html" if scenario.get("build_page") else f"c/{scenario['l1']}/index.html#oss-scenario-{scenario['id']}"
        entries.append({
            "type": "scenario", "name": scenario["name"],
            "desc": f"{scenario['lib_count']} 个库", "url": url,
        })
    for lib in libs:
        if lib.get("alternative_of") or lib.get("discovery_hidden") is True:
            continue
        scenario = next((s for s in scenarios if s["l1"] == lib["l1"] and s["id"] == lib["l2"]), None)
        if lib.get("built"):
            url = f"l/{lib['l1']}/{lib['id']}.html"
        elif scenario and scenario.get("build_page"):
            url = f"c/{lib['l1']}/{lib['l2']}/index.html#oss-lib-{lib['id']}"
        else:
            url = f"c/{lib['l1']}/index.html#oss-lib-{lib['id']}"
        entries.append({
            "type": "lib", "id": lib["id"], "name": lib["repo"],
            "desc": (public_summary(lib, 110, cat_names.get(lib["l1"], ""), scenario_names.get((lib["l1"], lib["l2"]), "")) if lib.get("built") else ""),
            "url": url, "module": lib["module"], "built": bool(lib.get("built")),
        })
    content = "/* 由 build_oss_pages.py 生成；含全部库目录、分类与场景；built 决定是否有独立说明书。 */\nwindow.OSS_SEARCH_INDEX = " + compact_json(entries) + ";\n"
    write_if_changed(ASSETS_DIR / "search-index-oss.js", content, changed)


def build_moved_aliases(libs, overrides, changed: list[str]) -> None:
    """分类迁移保留旧详情 URL；只生成 noindex 跳转，不复制正文。"""
    by_id = {x["id"]: x for x in libs}
    for item in overrides:
        if not isinstance(item, dict):
            continue
        fields = item.get("fields") if isinstance(item.get("fields"), dict) else item
        old_rel = fields.get("moved_from")
        lib = by_id.get(item.get("id") or item.get("key"))
        if not old_rel or not lib or not lib.get("built"):
            continue
        new_rel = library_rel(lib)
        if old_rel == new_rel:
            continue
        old_path = ROOT / old_rel
        target = relative_href(old_rel, new_rel)
        canonical = canonical_for(new_rel)
        html_text = f"""<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<link rel="canonical" href="{e(canonical)}">
<meta http-equiv="refresh" content="0; url={e(target)}">
<title>页面已迁移 · {e(lib.get('name') or lib['repo'])}</title>
</head><body><main><h1>页面已迁移</h1><p>该说明书已移动到新的分类地址。</p><p><a href="{e(target)}">继续阅读{e(lib.get('name') or lib['repo'])} →</a></p></main></body></html>
"""
        write_if_changed(old_path, html_text, changed)


def refresh_root_search_version(changed: list[str]) -> None:
    """索引变化时只刷新根搜索页/门户，禁止调用主生成器全量 build。"""
    main_script = ROOT / "scripts" / "build_pages.py"
    if not main_script.exists():
        return
    import importlib.util
    spec = importlib.util.spec_from_file_location("xn_main_pages", main_script)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    before = (ROOT / "search.html").read_bytes() if (ROOT / "search.html").exists() else b""
    module.build_portal_only()
    after = (ROOT / "search.html").read_bytes() if (ROOT / "search.html").exists() else b""
    if before != after:
        changed.append("search.html")


def build_site(page_key: str | None = None, ensure_page: bool = False) -> tuple[list[str], dict]:
    categories, scenarios, libs, overrides, _exemptions = registry_data()
    cat_map = {x["id"]: x for x in categories}
    scenario_map = {(x["l1"], x["id"]): x for x in scenarios}
    cat_names = {x["id"]: x["name"] for x in categories}
    scenario_names = {key: x["name"] for key, x in scenario_map.items()}
    changed = []
    selected_lib = None
    if page_key:
        selected_lib = next((x for x in libs if x.get("id") == page_key or x.get("repo") == page_key or str(x.get("source_seq")) == page_key), None)
        if selected_lib is None:
            raise KeyError(f"未找到 page key: {page_key}")
        if ensure_page and not selected_lib.get("built"):
            selected_lib["built"] = True
            write_if_changed(DATA_DIR / "libs.json", json_text(libs), changed)

    build_search_index(categories, scenarios, libs, changed)
    write_if_changed(OSS_DIR / "index.html", render_portal(categories, scenarios, libs), changed)

    if selected_lib is None:
        for cat in categories:
            cat_scenarios = [x for x in scenarios if x["l1"] == cat["id"]]
            cat_libs = [x for x in libs if x["l1"] == cat["id"]]
            write_if_changed(
                OSS_DIR / "c" / cat["id"] / "index.html",
                render_l1(cat, cat_scenarios, cat_libs), changed,
            )
            for scenario in cat_scenarios:
                if not scenario.get("build_page"):
                    continue
                scenario_libs = [x for x in cat_libs if x["l2"] == scenario["id"]]
                write_if_changed(
                    OSS_DIR / "c" / cat["id"] / scenario["id"] / "index.html",
                    render_l2(cat, scenario, cat_scenarios, scenario_libs), changed,
                )
        for lib in libs:
            if lib.get("built"):
                write_if_changed(ROOT / library_rel(lib), render_library(
                    lib, cat_map[lib["l1"]], scenario_map[(lib["l1"], lib["l2"])], libs,
                    cat_names=cat_names, scenario_names=scenario_names,
                ), changed)
    else:
        lib = selected_lib
        cat = cat_map[lib["l1"]]
        cat_scenarios = [x for x in scenarios if x["l1"] == cat["id"]]
        cat_libs = [x for x in libs if x["l1"] == cat["id"]]
        scenario = scenario_map[(lib["l1"], lib["l2"])]
        write_if_changed(OSS_DIR / "c" / cat["id"] / "index.html", render_l1(cat, cat_scenarios, cat_libs), changed)
        if scenario.get("build_page"):
            scenario_libs = [x for x in cat_libs if x["l2"] == scenario["id"]]
            write_if_changed(
                OSS_DIR / "c" / cat["id"] / scenario["id"] / "index.html",
                render_l2(cat, scenario, cat_scenarios, scenario_libs), changed,
            )
        write_if_changed(ROOT / library_rel(lib), render_library(
            lib, cat, scenario, libs, cat_names=cat_names, scenario_names=scenario_names,
        ), changed)
        # 索引哈希变化后，只刷新其它已建详情的脚本版本引用；正文/related 不变。
        for other in libs:
            if not other.get("built") or other["id"] == lib["id"]:
                continue
            other_cat = cat_map[other["l1"]]
            other_scenario = scenario_map[(other["l1"], other["l2"])]
            write_if_changed(ROOT / library_rel(other), render_library(
                other, other_cat, other_scenario, libs,
                cat_names=cat_names, scenario_names=scenario_names,
            ), changed)

    build_moved_aliases(libs, overrides, changed)
    refresh_root_search_version(changed)

    summary = {
        "built_pages": sum(bool(x.get("built")) for x in libs),
        "mode": "page" if selected_lib else "all",
        "page": selected_lib["id"] if selected_lib else None,
    }
    return changed, summary


def build_fixture() -> str:
    categories, scenarios, libs, _overrides, _exemptions = registry_data()
    cat_names = {x["id"]: x["name"] for x in categories}
    scenario_names = {(x["l1"], x["id"]): x["name"] for x in scenarios}
    lib = next(
        (x for x in libs if not public_summary_info(
            x, 220, cat_names.get(x["l1"], ""), scenario_names.get((x["l1"], x["l2"]), ""),
        )[1]),
        libs[0],
    )
    cat = next(x for x in categories if x["id"] == lib["l1"])
    scenario = next(x for x in scenarios if x["l1"] == lib["l1"] and x["id"] == lib["l2"])
    rel = "oss/_template-fixture.html"
    content = render_library(
        lib, cat, scenario, libs, rel=rel, fixture=True,
        cat_names=cat_names, scenario_names=scenario_names,
    )
    changed = []
    write_if_changed(ROOT / rel, content, changed)
    return rel


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="OSS 注册表与静态页生成器")
    parser.add_argument("--import-catalog", action="store_true")
    parser.add_argument("--catalog-dir", type=Path)
    parser.add_argument("--source-csv", type=Path)
    parser.add_argument("--build", action="store_true")
    parser.add_argument("--page")
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--fixture", action="store_true")
    parser.add_argument("--fixture-check", action="store_true")
    parser.add_argument("--changed-json", type=Path)
    args = parser.parse_args(argv)

    all_changed = []
    report = {}
    exit_code = 0
    try:
        if args.import_catalog:
            result = import_catalog(args.catalog_dir, args.source_csv)
            report["import"] = result
            all_changed.extend(result["changed"])
            if not result["ok"]:
                exit_code = 1
            print(json.dumps(result, ensure_ascii=False, indent=2))
        if args.check:
            result = check_registry()
            report["check"] = result
            if not args.import_catalog:
                print(json.dumps(result, ensure_ascii=False, indent=2))
            else:
                print(json.dumps({"check": result}, ensure_ascii=False, indent=2))
            if not result["ok"]:
                exit_code = 1
        if args.page or args.build:
            if not args.check:
                checked = check_registry(check_generated=False, check_built_pages=False)
                if not checked["ok"]:
                    print(json.dumps(checked, ensure_ascii=False, indent=2))
                    return 1
            changed, summary = build_site(args.page, ensure_page=bool(args.page))
            all_changed.extend(changed)
            report["build"] = {"changed": changed, **summary}
            print(f"changed={len(changed)}")
            print(json.dumps(changed, ensure_ascii=False))
            print(json.dumps(summary, ensure_ascii=False))
        if args.fixture:
            fixture = build_fixture()
            report["fixture"] = fixture
            print(f"fixture={fixture}")
        if args.fixture_check:
            _cats, _scenarios, fixture_libs, _overrides, _exemptions = registry_data()
            result = check_generated_html(include_fixture=True, libs=fixture_libs)
            report["fixture_check"] = result
            print(json.dumps(result, ensure_ascii=False, indent=2))
            if not result["ok"]:
                exit_code = 1
    except (KeyError, ValueError, OSError, json.JSONDecodeError) as exc:
        print(json.dumps({"ok": False, "error": str(exc)}, ensure_ascii=False), file=sys.stderr)
        return 1

    if args.changed_json:
        write_if_changed(args.changed_json, json_text(sorted(set(all_changed))))
    if not any((args.import_catalog, args.check, args.build, bool(args.page), args.fixture, args.fixture_check)):
        parser.print_help()
        return 2
    return exit_code


if __name__ == "__main__":
    raise SystemExit(main())
