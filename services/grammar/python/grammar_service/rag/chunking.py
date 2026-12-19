from dataclasses import dataclass
import re

@dataclass(frozen=True)
class DocumentChunk:
    index: int
    text: str
    page: int | None = None

def chunk_document(text: str, chunk_size: int, overlap: int) -> list[DocumentChunk]:
    paragraphs = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
    chunks: list[DocumentChunk] = []
    current = ""
    for paragraph in paragraphs:
        if len(paragraph) > chunk_size:
            if current: chunks.append(DocumentChunk(len(chunks), current)); current = ""
            start = 0
            while start < len(paragraph):
                end = min(len(paragraph), start + chunk_size)
                chunks.append(DocumentChunk(len(chunks), paragraph[start:end]))
                if end == len(paragraph): break
                start = max(start + 1, end - overlap)
            continue
        if current and len(current) + len(paragraph) + 2 > chunk_size:
            chunks.append(DocumentChunk(len(chunks), current))
            tail = current[-overlap:] if overlap else ""
            current = (tail + "\n\n" + paragraph).strip()
        else:
            current = (current + "\n\n" + paragraph).strip()
    if current: chunks.append(DocumentChunk(len(chunks), current))
    return chunks
