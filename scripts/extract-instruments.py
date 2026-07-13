#!/usr/bin/env python3
"""Extract assessment questions and rubrics from the canonical TCIT workbooks."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

from openpyxl import load_workbook


SCHEMA_VERSION = "tcit-assessment-v1"
INSTRUMENTS = {
    "esms": {
        "filename": "TCIT-ESMS-Assessment.xlsx",
        "title": "TCIT ESMS Assessment",
        "short_title": "ESMS",
        "framework": "IFC PS1/ESMS và ESG đặc thù cảng biển",
        "tab_name": "ESMS_Raw",
        "expected_sections": 9,
        "expected_questions": 53,
        "rubric_levels": 6,
        "min_score": 0,
        "max_score": 5,
        "overall_mode": None,
        "bands": [],
    },
    "gpas": {
        "filename": "TCIT-GPAS-Readiness_1.xlsx",
        "title": "TCIT GPAS Readiness",
        "short_title": "GPAS Readiness",
        "framework": "Green Port Award System của APSN",
        "tab_name": "GPAS_Raw",
        "expected_sections": 9,
        "expected_questions": 30,
        "rubric_levels": 5,
        "min_score": 1,
        "max_score": 5,
        "overall_mode": "mean_of_sections",
        "bands": [
            {"min": 1.0, "max": 1.5, "label": "Chưa sẵn sàng"},
            {"min": 1.5, "max": 2.5, "label": "Chuẩn bị"},
            {"min": 2.5, "max": 3.5, "label": "Đạt chuẩn GPAS"},
            {"min": 3.5, "max": 4.5, "label": "Vượt chuẩn"},
            {"min": 4.5, "max": None, "label": "Mẫu mực APSN"},
        ],
    },
    "tccs": {
        "filename": "TCIT-GreenPort-Assessment-TCCS022022.xlsx",
        "title": "TCIT Green Port Assessment",
        "short_title": "Green Port TCCS 02:2022",
        "framework": "TCCS 02:2022/CHHVN",
        "tab_name": "TCCS_Raw",
        "expected_sections": 10,
        "expected_questions": 31,
        "rubric_levels": 5,
        "min_score": 1,
        "max_score": 5,
        "overall_mode": "mean_of_sections",
        "bands": [
            {"min": 1.0, "max": 1.5, "label": "Chưa đạt (Non-compliant)"},
            {"min": 1.5, "max": 2.5, "label": "Sơ khởi (Initial)"},
            {"min": 2.5, "max": 3.5, "label": "Đạt cơ bản (Basic Green Port)"},
            {"min": 3.5, "max": 4.5, "label": "Tiên tiến (Advanced Green Port)"},
            {"min": 4.5, "max": None, "label": "Xuất sắc (Excellent Green Port)"},
        ],
    },
}


def fail(message: str) -> None:
    raise RuntimeError(message)


def text(value: Any, location: str) -> str:
    if value is None:
        fail(f"Missing text at {location}")
    if not isinstance(value, str):
        value = str(value)
    if not value:
        fail(f"Empty text at {location}")
    return value


def score_from_rubric(value: str, instrument_id: str, location: str) -> int:
    if instrument_id == "esms":
        match = re.search(r"\(=\s*(\d+)\)\s*$", value)
    else:
        match = re.match(r"\s*(\d+)\s*(?:=|–|-|\.)\s*", value)
    if not match:
        fail(f"Cannot parse rubric score at {location}: {value!r}")
    return int(match.group(1))


def merge_for_question(ws: Any, top_row: int) -> Any:
    for merged in ws.merged_cells.ranges:
        if merged.min_col <= 2 <= merged.max_col and merged.min_row == top_row:
            return merged
    fail(f"No merged B-cell rubric block in {ws.title}!B{top_row}")


def question_starts(ws: Any) -> list[int]:
    rows: set[int] = set()
    for dv in ws.data_validations.dataValidation:
        if dv.type != "list":
            continue
        for cell_range in dv.sqref.ranges:
            if cell_range.min_col <= 2 <= cell_range.max_col:
                rows.add(cell_range.min_row)
    if not rows:
        fail(f"No score data validation found on {ws.title}")
    return sorted(rows)


def extract_instrument(source_dir: Path, instrument_id: str, meta: dict[str, Any]) -> dict[str, Any]:
    workbook_path = source_dir / meta["filename"]
    if not workbook_path.exists():
        fail(f"Workbook not found: {workbook_path}")
    wb = load_workbook(workbook_path, data_only=False, read_only=False)
    section_sheets = []
    for ws in wb.worksheets:
        try:
            question_starts(ws)
        except RuntimeError:
            continue
        section_sheets.append(ws)
    if len(section_sheets) != meta["expected_sections"]:
        fail(f"{instrument_id}: expected {meta['expected_sections']} sections, found {len(section_sheets)}")
    section_sheets.sort(key=lambda ws: int(re.match(r"\s*(\d+)", ws.title).group(1)))

    sections: list[dict[str, Any]] = []
    seen_question_ids: set[str] = set()
    total_questions = 0
    for section_order, ws in enumerate(section_sheets, start=1):
        title = text(ws.cell(1, 1).value, f"{ws.title}!A1")
        section_id = f"{instrument_id}.s{section_order:02d}"
        questions: list[dict[str, Any]] = []
        for question_order, top_row in enumerate(question_starts(ws), start=1):
            merged = merge_for_question(ws, top_row)
            if merged.max_col < 2:
                fail(f"Invalid rubric block at {ws.title}!B{top_row}")
            question_text = text(ws.cell(top_row, 1).value, f"{ws.title}!A{top_row}")
            rubric_rows: list[tuple[int, str, int]] = []
            for row in range(top_row + 1, merged.max_row + 1):
                value = ws.cell(row, 1).value
                if value is None:
                    continue
                candidate = text(value, f"{ws.title}!A{row}")
                try:
                    score = score_from_rubric(candidate, instrument_id, f"{ws.title}!A{row}")
                except RuntimeError:
                    continue
                rubric_rows.append((row, candidate, score))
            if len(rubric_rows) != meta["rubric_levels"]:
                fail(
                    f"{instrument_id}: {ws.title} question {question_order} has "
                    f"{len(rubric_rows)} rubric levels, expected {meta['rubric_levels']}"
                )
            rubrics = [
                {"score": score, "description": value}
                for _, value, score in rubric_rows
            ]
            expected_scores = list(range(meta["min_score"], meta["max_score"] + 1))
            if [item["score"] for item in rubrics] != expected_scores:
                fail(f"{instrument_id}: score sequence is invalid at {ws.title}!A{top_row + 1}")
            question_id = f"{instrument_id}.s{section_order:02d}.q{question_order:02d}"
            if question_id in seen_question_ids:
                fail(f"Duplicate question ID: {question_id}")
            seen_question_ids.add(question_id)
            questions.append({
                "id": question_id,
                "order": question_order,
                "title": question_text,
                "rubrics": rubrics,
                "source": {"sheet": ws.title, "question_row": top_row, "rubric_rows": [row for row, _, _ in rubric_rows]},
            })
        sections.append({"id": section_id, "order": section_order, "title": title, "questions": questions})
        total_questions += len(questions)

    if total_questions != meta["expected_questions"]:
        fail(f"{instrument_id}: expected {meta['expected_questions']} questions, found {total_questions}")
    return {
        "id": instrument_id,
        "title": meta["title"],
        "shortTitle": meta["short_title"],
        "framework": meta["framework"],
        "sourceWorkbook": meta["filename"],
        "schemaVersion": SCHEMA_VERSION,
        "tabName": meta["tab_name"],
        "expectedSections": meta["expected_sections"],
        "expectedQuestions": meta["expected_questions"],
        "rubricLevels": meta["rubric_levels"],
        "minScore": meta["min_score"],
        "maxScore": meta["max_score"],
        "overallMode": meta["overall_mode"],
        "bands": meta["bands"],
        "sections": sections,
    }


def manifest_for(configs: dict[str, dict[str, Any]]) -> dict[str, Any]:
    output: dict[str, Any] = {}
    for instrument_id, config in configs.items():
        output[instrument_id] = {
            "tabName": config["tabName"],
            "schemaVersion": config["schemaVersion"],
            "minScore": config["minScore"],
            "maxScore": config["maxScore"],
            "expectedSections": config["expectedSections"],
            "expectedQuestions": config["expectedQuestions"],
            "overallMode": config["overallMode"],
            "bands": config["bands"],
            "sections": [
                {"id": section["id"], "order": section["order"], "questionIds": [q["id"] for q in section["questions"]]}
                for section in config["sections"]
            ],
        }
    return output


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-dir", required=True, type=Path)
    parser.add_argument("--output-dir", required=True, type=Path)
    args = parser.parse_args()
    configs: dict[str, dict[str, Any]] = {}
    for instrument_id, meta in INSTRUMENTS.items():
        configs[instrument_id] = extract_instrument(args.source_dir, instrument_id, meta)

    data_dir = args.output_dir / "src" / "data" / "instruments"
    apps_dir = args.output_dir / "apps-script"
    data_dir.mkdir(parents=True, exist_ok=True)
    apps_dir.mkdir(parents=True, exist_ok=True)
    for instrument_id, config in configs.items():
        (data_dir / f"{instrument_id}.json").write_text(json.dumps(config, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    manifest = manifest_for(configs)
    manifest_text = "const INSTRUMENT_MANIFEST = " + json.dumps(manifest, ensure_ascii=False, indent=2) + ";\n"
    (apps_dir / "InstrumentManifest.gs").write_text(manifest_text, encoding="utf-8")
    print(f"Extracted {len(configs)} instruments, {sum(c['expectedQuestions'] for c in configs.values())} questions")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"extract-instruments: {exc}", file=sys.stderr)
        raise SystemExit(1)
