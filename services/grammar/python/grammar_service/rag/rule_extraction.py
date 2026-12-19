import re
from .chunking import DocumentChunk
from .models import ExtractedRule

RULE_HINTS = re.compile(r"(?i)\b(grammar rule|rule|usage|use of|must|should|never|always|avoid|agreement|tense|punctuation|capitalization|syntax|plural|singular|pronoun|verb|noun|adjective|adverb|preposition|clause|article|determiner)\b")

def validate_candidates(candidates: list[ExtractedRule]) -> list[ExtractedRule]:
    accepted=[]; seen=set()
    for rule in candidates:
        title=re.sub(r"\s+"," ",rule.title).strip(" .:-")
        description=re.sub(r"\s+"," ",rule.description).strip()
        evidence=re.sub(r"\s+"," ",rule.evidence).strip()
        key=re.sub(r"\W+","",description.casefold())
        if len(title)<3 or len(description)<25 or not evidence or key in seen: continue
        if not RULE_HINTS.search(description): continue
        if evidence.casefold() not in description.casefold() and description.casefold() not in evidence.casefold(): continue
        seen.add(key)
        accepted.append(rule.model_copy(update={"title":title[:180],"description":description[:3000],"evidence":evidence}))
    return accepted

def extract_candidate_rules(chunks: list[DocumentChunk]) -> list[ExtractedRule]:
    candidates=[]
    for chunk in chunks:
        for raw in re.split(r"(?<=[.!?])\s+(?=[A-Z0-9])|\n+",chunk.text):
            sentence=re.sub(r"\s+"," ",raw).strip(" •-*\t")
            if not 35<=len(sentence)<=1200 or not RULE_HINTS.search(sentence): continue
            title=sentence.split(".")[0][:100].strip()
            confidence=min(.86,.48+.07*len(RULE_HINTS.findall(sentence))+(.12 if re.search(r"(?i)\bmust|should|never|always|avoid\b",sentence) else 0))
            candidates.append(ExtractedRule(title=title,description=sentence,level="medium",confidence=round(confidence,2),
                evidence=sentence,source_pages=[chunk.page] if chunk.page else []))
    return validate_candidates(candidates)
