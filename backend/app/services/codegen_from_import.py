"""Generate Playwright TypeScript script files from parsed Excel import cases."""

from __future__ import annotations

import json
import re
from collections import defaultdict
from typing import Any

from app.domain.script_paths import GENERATED_DIR, GENERATED_PREFIX


def _js_str(s: str) -> str:
    return json.dumps(s, ensure_ascii=False)


def _comment_lines(text: str | None, indent: str = "    ") -> str:
    if not text:
        return ""
    lines = text.replace("\r\n", "\n").replace("\r", "\n").split("\n")[:50]
    out = []
    for line in lines:
        safe = line.replace("*/", "* /")
        out.append(f"{indent}// {safe}")
    return "\n".join(out)


def _file_slug(suite: str | None) -> str:
    raw = (suite or "general").strip().lower()
    slug = re.sub(r"[^a-z0-9]+", "-", raw).strip("-")
    return (slug[:60] or "general")


def _group_by_suite(cases: list[dict[str, Any]]) -> dict[str, list[dict[str, Any]]]:
    groups: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for case in cases:
        suite_key = (case.get("suite") or "").strip() or "General"
        groups[suite_key].append(case)
    return dict(groups)


def _test_title(case: dict[str, Any]) -> str:
    tid = (case.get("test_id") or "").strip()
    title = (case.get("title") or "Untitled").strip()
    if tid:
        combined = f"{tid}: {title}"
    else:
        combined = title
    return combined[:220] if len(combined) > 220 else combined


def _emit_test_fn(target_url: str, case: dict[str, Any]) -> str:
    title = _test_title(case)
    title_lit = _js_str(title)
    base_lit = _js_str(target_url.rstrip("/") + "/")

    parts = [
        f"  test({title_lit}, async ({{ page }}) => {{",
        '    // --- From Excel import ---',
    ]
    for label, key in [
        ("Test ID", "test_id"),
        ("Priority", "priority"),
        ("Tags", "tags"),
    ]:
        val = case.get(key)
        if val:
            parts.append(f"    // {label}: {val}")
    if case.get("description"):
        parts.append("    //")
        parts.append(_comment_lines(case["description"], "    "))
    if case.get("steps"):
        parts.append("    // Steps:")
        parts.append(_comment_lines(case["steps"], "    "))
    if case.get("expected_result"):
        parts.append("    // Expected result:")
        parts.append(_comment_lines(case["expected_result"], "    "))
    if case.get("test_data"):
        parts.append("    // Test data:")
        parts.append(_comment_lines(case["test_data"], "    "))

    parts.extend(
        [
            "    //",
            "    // TODO: Replace with real selectors from your app.",
            f"    await page.goto({base_lit});",
            "    // Example: await expect(page.getByRole('heading')).toBeVisible();",
            "  });",
        ]
    )
    return "\n".join(parts)


def _emit_suite_file(suite_name: str, cases: list[dict[str, Any]], target_url: str) -> str:
    describe_lit = _js_str(suite_name or "General")
    blocks = [
        'import { test, expect } from "@playwright/test";',
        "",
        f"test.describe({describe_lit}, () => {{",
    ]
    for case in cases:
        blocks.append(_emit_test_fn(target_url, case))
        blocks.append("")
    blocks.append("});")
    blocks.append("")
    return "\n".join(blocks)


def build_playwright_files_from_cases(
    target_url: str,
    cases: list[dict[str, Any]],
) -> dict[str, str]:
    """
    Map relative path -> file content. Paths use `GENERATED_PREFIX` (import-driven specs).
    """
    if not cases:
        return {}
    groups = _group_by_suite(cases)
    out: dict[str, str] = {}
    used_paths: set[str] = set()
    for suite_name, suite_cases in groups.items():
        base_slug = _file_slug(suite_name if suite_name != "General" else None)
        path = f"{GENERATED_PREFIX}{base_slug}.spec.ts"
        if path in used_paths:
            n = 2
            while True:
                candidate = f"{GENERATED_PREFIX}{base_slug}-{n}.spec.ts"
                if candidate not in used_paths:
                    path = candidate
                    break
                n += 1
        used_paths.add(path)
        out[path] = _emit_suite_file(suite_name, suite_cases, target_url)
    return out


def codegen_steps_json(case_count: int, file_count: int) -> str:
    steps = [
        {"name": "Load latest Excel import", "source": "template", "done": True},
        {"name": f"Normalize {case_count} test case(s)", "source": "template", "done": True},
        {"name": "Build intermediate representation", "source": "template", "done": True},
        {"name": "Render Playwright TypeScript", "source": "template", "done": True},
        {"name": f"Write {file_count} file(s) under {GENERATED_DIR}/", "source": "template", "done": True},
    ]
    return json.dumps(steps)
