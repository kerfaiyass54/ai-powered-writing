import csv
import io
from typing import Any

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from text_service.application.services.csv_text_analysis_agent import (
    CsvTextAnalysisAgent, CsvTextAnalysisError,
)
from text_service.core.config import get_settings

router = APIRouter()
MAX_FILE_BYTES = 5 * 1024 * 1024
MAX_ROWS = 500


@router.post("/import/csv/preview")
async def preview_csv(
    file: UploadFile = File(...),
    desired_attributes: str | None = Form(default=None, alias="desiredAttributes"),
) -> dict[str, Any]:
    filename = file.filename or "upload.csv"
    if not filename.lower().endswith(".csv"):
        raise HTTPException(status_code=415, detail="Only CSV files are supported.")
    raw = await file.read(MAX_FILE_BYTES + 1)
    if len(raw) > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="CSV file must not exceed 5 MB.")
    try:
        decoded = raw.decode("utf-8-sig")
        reader = csv.DictReader(io.StringIO(decoded, newline=""))
        if reader.fieldnames:
            reader.fieldnames = [header.strip() if header else "" for header in reader.fieldnames]
        headers = [header for header in (reader.fieldnames or []) if header]
        if not headers:
            raise ValueError("The CSV must contain a header row.")
        source_rows = list(reader)
    except (UnicodeDecodeError, csv.Error, ValueError) as exc:
        raise HTTPException(status_code=422, detail=f"Invalid UTF-8 CSV: {exc}") from exc
    if len(source_rows) > MAX_ROWS:
        raise HTTPException(status_code=413, detail="CSV files are limited to 500 data rows.")
    if not source_rows:
        raise HTTPException(status_code=422, detail="The CSV contains no data rows.")

    settings = get_settings()
    agent = CsvTextAnalysisAgent(
        api_key=settings.openai_api_key,
        model=settings.openai_model,
        api_url=settings.openai_chat_completions_url,
    )
    try:
        extracted = await agent.analyze(headers, source_rows, desired_attributes)
    except CsvTextAnalysisError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    items = []
    for record in extracted:
        line_number = record.get("lineNumber")
        title = record.get("title")
        content = record.get("content")
        creator_id = record.get("creatorId") or "csv-import"
        description = record.get("description")
        errors = []
        if not isinstance(title, str) or not title.strip():
            errors.append({"field": "title", "message": "A title could not be extracted."})
        if not isinstance(content, str) or not content.strip():
            errors.append({"field": "content", "message": "A text body could not be extracted."})
        if not isinstance(creator_id, str) or not creator_id.strip():
            errors.append({"field": "creatorId", "message": "Creator ID is empty."})
        text = None
        if not errors:
            text = {"title": title.strip()[:180], "description": description,
                    "content": content, "creatorId": creator_id.strip()}
        items.append({"lineNumber": line_number, "valid": not errors,
                      "text": text, "attributes": record.get("attributes", {}),
                      "errors": errors})
    valid = sum(1 for item in items if item["valid"])
    return {"filename": filename, "totalRows": len(source_rows), "validRows": valid,
            "invalidRows": len(items) - valid, "items": items}
