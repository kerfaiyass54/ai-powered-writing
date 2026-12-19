from grammar_service.rag.chunking import chunk_document
from grammar_service.rag.extraction import DocumentExtractionError, extract_document
from grammar_service.rag.models import RAGOptions
from grammar_service.rag.pipeline import process_document

def test_chunking_respects_overlap_and_size():
    chunks = chunk_document("A " * 400, chunk_size=300, overlap=40)
    assert len(chunks) > 1
    assert all(len(chunk.text) <= 300 for chunk in chunks)

def test_text_extraction_and_rule_candidates():
    text = ("Grammar rules\n\nA singular subject must use a singular verb in the present tense. "
            "Use the past simple for completed actions in the past. " * 3)
    rules, warnings, count = process_document("guide.txt", text.encode(), RAGOptions(), lambda *_: None)
    assert count > 0
    assert rules
    assert rules[0].evidence

def test_unsupported_file_type_is_rejected():
    try:
        extract_document("archive.zip", b"not a grammar document")
        assert False, "Expected unsupported extension to fail"
    except DocumentExtractionError as error:
        assert "Unsupported file type" in str(error)

def test_empty_document_is_rejected():
    try:
        extract_document("guide.txt", b"")
        assert False, "Expected empty document to fail"
    except DocumentExtractionError as error:
        assert "empty" in str(error).lower()
