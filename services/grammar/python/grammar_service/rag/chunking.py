from dataclasses import dataclass
import re
@dataclass(frozen=True)
class DocumentChunk:
    index:int
    text:str
    page:int|None=None

def chunk_document(text:str,chunk_size:int,overlap:int)->list[DocumentChunk]:
    marker=re.compile(r"(?m)^\[PAGE (\d+)\]\s*$")
    sections=[]; page=None; lines=[]
    for line in text.splitlines():
        match=marker.match(line.strip())
        if match:
            if lines: sections.append((page,"\n".join(lines)))
            page=int(match.group(1)); lines=[]
        else: lines.append(line)
    if lines: sections.append((page,"\n".join(lines)))
    chunks=[]
    for page,section in sections:
        paragraphs=[p.strip() for p in re.split(r"\n\s*\n",section) if p.strip()]
        current=""
        for paragraph in paragraphs:
            if len(paragraph)>chunk_size:
                if current: chunks.append(DocumentChunk(len(chunks),current,page)); current=""
                start=0
                while start<len(paragraph):
                    end=min(len(paragraph),start+chunk_size)
                    chunks.append(DocumentChunk(len(chunks),paragraph[start:end],page))
                    if end==len(paragraph): break
                    start=max(start+1,end-overlap)
                continue
            if current and len(current)+len(paragraph)+2>chunk_size:
                chunks.append(DocumentChunk(len(chunks),current,page))
                current=(current[-overlap:] if overlap else "")+"\n\n"+paragraph
                current=current.strip()
            else: current=(current+"\n\n"+paragraph).strip()
        if current: chunks.append(DocumentChunk(len(chunks),current,page))
    return chunks
