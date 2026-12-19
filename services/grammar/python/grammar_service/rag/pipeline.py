from .chunking import chunk_document
from .extraction import extract_document
from .models import RAGOptions
from .retrieval import hybrid_retrieve, rerank\nfrom .chunking import DocumentChunk
from .rule_extraction import extract_candidate_rules

def process_document(filename: str, data: bytes, options: RAGOptions, progress):
    text, warnings = extract_document(filename, data)
    progress("chunking", 25, "Splitting document into overlapping semantic chunks")
    chunks = chunk_document(text, options.chunk_size, options.chunk_overlap)
    if not chunks: raise ValueError("No document chunks were produced.")
    progress("indexing", 40, f"Prepared {len(chunks)} chunks for retrieval")
    query = "grammar rules usage constraints syntax tense agreement punctuation examples"
    progress("retrieving", 55, "Running BM25 lexical retrieval and relevance scoring")
    if options.retrieval_mode == "keyword":\n        retrieved = [(chunk, float(sum(1 for term in query.lower().split() if term in chunk.text.lower()))) for chunk in chunks]\n        retrieved = sorted((item for item in retrieved if item[1] > 0), key=lambda item: item[1], reverse=True)[:options.top_k]\n    else:\n        retrieved = hybrid_retrieve(chunks, query, options.top_k)
    if options.use_reranking:
        progress("reranking", 70, "Reranking retrieved passages by query coverage and rule signals")
        retrieved = rerank(retrieved, query, options.rerank_top_n)
    selected = [chunk for chunk, _score in retrieved]
    progress("extracting_rules", 85, "Extracting candidate grammar rules with source evidence")
    rules = extract_candidate_rules(selected)
    return rules, warnings + ([] if rules else ["No rule-like statements were detected. Try a more detailed grammar reference document."]), len(chunks)
