import csv
import io
import re
from pathlib import Path
from bs4 import BeautifulSoup

SUPPORTED_EXTENSIONS = {".txt", ".md", ".pdf", ".docx", ".pptx", ".html", ".htm", ".csv"}

class DocumentExtractionError(ValueError):
    pass

def extract_document(filename: str, data: bytes) -> tuple[str, list[str]]:
    ext = Path(filename).suffix.lower()
    warnings: list[str] = []
    if ext not in SUPPORTED_EXTENSIONS:
        raise DocumentExtractionError(f"Unsupported file type '{ext or 'unknown'}'. Supported: {', '.join(sorted(SUPPORTED_EXTENSIONS))}.")
    if not data:
        raise DocumentExtractionError("The uploaded document is empty.")
    if ext in {".txt", ".md"}:
        text = data.decode("utf-8-sig", errors="replace")
        if "\ufffd" in text: warnings.append("Some characters could not be decoded as UTF-8.")
    elif ext in {".html", ".htm"}:
        text = BeautifulSoup(data.decode("utf-8", errors="replace"), "html.parser").get_text("\n")
    elif ext == ".csv":
        rows = csv.reader(io.StringIO(data.decode("utf-8-sig", errors="replace")))
        text = "\n".join(" | ".join(cell.strip() for cell in row) for row in rows)
    elif ext == ".pdf":
        try:
            import fitz
            pages = []
            with fitz.open(stream=data, filetype="pdf") as pdf:
                for index, page in enumerate(pdf):
                    page_text = page.get_text("text").strip()
                    if page_text: pages.append(f"[PAGE {index + 1}]\n{page_text}")
            text = "\n\n".join(pages)
            if not text: warnings.append("No selectable text found; scanned PDFs need OCR before ingestion.")
        except ImportError as exc:
            raise DocumentExtractionError("PDF support is unavailable; install the grammar service requirements.") from exc
    elif ext == ".docx":
        try:
            from docx import Document
            document = Document(io.BytesIO(data))
            text = "\n".join(p.text for p in document.paragraphs if p.text.strip())
            for table in document.tables:
                text += "\n" + "\n".join(" | ".join(cell.text for cell in row.cells) for row in table.rows)
        except ImportError as exc: raise DocumentExtractionError("DOCX support is unavailable.") from exc
    else:
        try:
            from pptx import Presentation
            presentation = Presentation(io.BytesIO(data))
            text = "\n".join(shape.text for slide in presentation.slides for shape in slide.shapes if getattr(shape, "has_text_frame", False) and shape.text.strip())
        except ImportError as exc: raise DocumentExtractionError("PPTX support is unavailable.") from exc
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    if len(text) < 40:
        raise DocumentExtractionError("The document contains too little readable text to extract reliable grammar rules.")
    return text, warnings
