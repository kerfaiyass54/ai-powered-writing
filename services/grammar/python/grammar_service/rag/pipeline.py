from .agents import GrammarRAGAgent
from .chunking import chunk_document
from .extraction import extract_document
from .models import RAGOptions

def process_document(filename: str, data: bytes, options: RAGOptions, progress):
    text, warnings = extract_document(filename, data)
    progress("chunking", 20, "Extracting document structure and creating overlapping chunks")
    chunks = chunk_document(text, options.chunk_size, options.chunk_overlap)
    if not chunks:
        raise ValueError("No document chunks were produced.")
    agent = GrammarRAGAgent(options)
    rules, agent_warnings = agent.run(chunks, progress)
    warnings.extend(agent_warnings)
    if not rules:
        warnings.append("No sufficiently supported grammar rules were found. No rules were added to the library.")
    return rules, warnings, len(chunks)
