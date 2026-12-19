import math
import re
from collections import Counter
from .chunking import DocumentChunk

TOKEN = re.compile(r"[\w'-]+", re.UNICODE)

def tokens(text: str) -> list[str]:
    return [t.casefold() for t in TOKEN.findall(text)]

def hybrid_retrieve(chunks: list[DocumentChunk], query: str, top_k: int) -> list[tuple[DocumentChunk, float]]:
    query_terms = tokens(query)
    if not query_terms: return []
    docs = [tokens(chunk.text) for chunk in chunks]
    df = Counter(term for doc in docs for term in set(doc))
    avg_len = sum(map(len, docs)) / max(1, len(docs))
    scored = []
    for chunk, doc in zip(chunks, docs):
        counts = Counter(doc)
        score = 0.0
        for term in set(query_terms):
            freq = counts[term]
            if not freq: continue
            idf = math.log(1 + (len(docs) - df[term] + .5) / (df[term] + .5))
            score += idf * (freq * 2.2) / (freq + 1.2 * (.25 + .75 * len(doc) / max(avg_len, 1)))
        phrase = " ".join(query_terms[:4])
        joined = " ".join(doc)
        if phrase and phrase in joined: score += 1.5
        if re.search(r"\b(rule|grammar|usage|syntax|tense|agreement|punctuation|clause|verb|noun)\b", chunk.text, re.I): score += .2
        if score: scored.append((chunk, score))
    return sorted(scored, key=lambda item: item[1], reverse=True)[:top_k]

def rerank(chunks: list[tuple[DocumentChunk, float]], query: str, limit: int) -> list[tuple[DocumentChunk, float]]:
    terms = set(tokens(query))
    ranked = []
    for chunk, retrieval_score in chunks:
        words = tokens(chunk.text)
        coverage = len(terms.intersection(words)) / max(1, len(terms))
        heading_bonus = .35 if re.search(r"(?im)^(?:#{1,4}\s|\d+(?:\.\d+)*\s)", chunk.text) else 0
        definition_bonus = .25 if re.search(r"(?i)\b(is|are|used to|refers to|means|rule)\b", chunk.text) else 0
        ranked.append((chunk, retrieval_score + coverage * 2 + heading_bonus + definition_bonus))
    return sorted(ranked, key=lambda item: item[1], reverse=True)[:limit]
