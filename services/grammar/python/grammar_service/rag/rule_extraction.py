import json
import re
from .chunking import DocumentChunk
from .models import ExtractedRule

RULE_HINTS = re.compile(r"(?i)\b(grammar rule|rule|usage|use of|must|should|never|always|avoid|agreement|tense|punctuation|capitalization|syntax|plural|singular|pronoun|verb|noun|adjective|adverb|preposition|clause)\b")

def extract_candidate_rules(chunks: list[DocumentChunk]) -> list[ExtractedRule]:
    candidates: list[ExtractedRule] = []
    seen: set[str] = set()
    for chunk in chunks:
        for raw in re.split(r"(?<=[.!?])\s+(?=[A-Z0-9])|\n+", chunk.text):
            sentence = re.sub(r"\s+", " ", raw).strip(" •-*\t")
            if not 35 <= len(sentence) <= 1200 or not RULE_HINTS.search(sentence): continue
            key = re.sub(r"\W+", "", sentence.casefold())
            if key in seen: continue
            seen.add(key)
            confidence = min(.91, .42 + .08 * len(RULE_HINTS.findall(sentence)) + (.12 if re.search(r"(?i)\bmust|should|never|always|avoid\b", sentence) else 0))
            title = sentence.split(".")[0][:100].strip()
            candidates.append(ExtractedRule(title=title, description=sentence, level="medium",
                confidence=round(confidence, 2), evidence=sentence))
    return candidates

def export_rules(rules: list[ExtractedRule]) -> str:
    return json.dumps([rule.model_dump() for rule in rules], ensure_ascii=False, indent=2)
