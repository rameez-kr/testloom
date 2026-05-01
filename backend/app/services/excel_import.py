"""Parse uploaded .xlsx test-case templates into normalized case dicts."""

from __future__ import annotations

import json
import re
from io import BytesIO
from typing import Any

import openpyxl
from openpyxl.worksheet.worksheet import Worksheet

# Normalized header -> canonical field
HEADER_MAP: dict[str, str] = {
    "test id": "test_id",
    "testid": "test_id",
    "id": "test_id",
    "suite": "suite",
    "module": "suite",
    "area": "suite",
    "title": "title",
    "name": "title",
    "test case": "title",
    "description": "description",
    "summary": "description",
    "steps": "steps",
    "step": "steps",
    "actions": "steps",
    "expected result": "expected_result",
    "expected": "expected_result",
    "expectation": "expected_result",
    "priority": "priority",
    "tags": "tags",
    "label": "tags",
    "test data": "test_data",
    "testdata": "test_data",
    "data": "test_data",
}

MAX_ROWS = 5000


def _norm_header(val: Any) -> str:
    if val is None:
        return ""
    s = str(val).strip().lower()
    s = re.sub(r"\s+", " ", s)
    return s


def _cell_str(val: Any) -> str | None:
    if val is None:
        return None
    if isinstance(val, float) and val == int(val):
        return str(int(val))
    s = str(val).strip()
    return s if s else None


def _sheet_by_name(wb: openpyxl.Workbook, sheet_name: str | None) -> Worksheet:
    if sheet_name and sheet_name.strip():
        name = sheet_name.strip()
        if name in wb.sheetnames:
            return wb[name]  # type: ignore[no-any-return]
        raise ValueError(f'Worksheet "{name}" not found. Available: {", ".join(wb.sheetnames)}')
    return wb[wb.sheetnames[0]]


def _map_header_row(row: list[Any]) -> dict[int, str]:
    """column_index_1based -> canonical field name."""
    col_to_field: dict[int, str] = {}
    for idx, cell in enumerate(row, start=1):
        key = HEADER_MAP.get(_norm_header(cell))
        if key and key not in col_to_field.values():
            col_to_field[idx] = key
    return col_to_field


def parse_test_cases_xlsx(data: bytes, sheet_name: str | None) -> tuple[list[dict[str, Any]], str | None]:
    """
    Returns (cases, error_message). cases is a list of dicts with canonical keys + _excel_row.
    """
    if not data:
        return [], "Empty file."

    try:
        wb = openpyxl.load_workbook(BytesIO(data), read_only=True, data_only=True)
    except Exception as e:  # noqa: BLE001
        return [], f"Could not read Excel file: {e}"

    cases: list[dict[str, Any]] = []
    err: str | None = None
    try:
        try:
            ws = _sheet_by_name(wb, sheet_name)
        except ValueError as e:
            err = str(e)
        else:
            rows_iter = ws.iter_rows(values_only=True)
            try:
                header_row = next(rows_iter)
            except StopIteration:
                err = "Worksheet is empty."
            else:
                col_map = _map_header_row(list(header_row))
                if "title" not in col_map.values():
                    err = 'Missing required column "Title" (or synonym). Check the header row.'
                else:
                    for offset, row in enumerate(rows_iter, start=2):
                        if offset > MAX_ROWS:
                            break
                        if not row:
                            continue
                        record: dict[str, Any] = {}
                        for col_idx, field in col_map.items():
                            if col_idx <= len(row):
                                record[field] = _cell_str(row[col_idx - 1])
                            else:
                                record[field] = None
                        title = record.get("title")
                        if not title:
                            continue
                        record["_excel_row"] = offset
                        cases.append(record)

                    if not err and not cases:
                        err = "No data rows with a Title. Add at least one row below the header."
    finally:
        wb.close()

    if err:
        return [], err
    return cases, None


def cases_to_json(cases: list[dict[str, Any]]) -> str:
    return json.dumps(cases, ensure_ascii=False)
