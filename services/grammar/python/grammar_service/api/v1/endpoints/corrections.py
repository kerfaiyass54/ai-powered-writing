import os

from elasticsearch import AsyncElasticsearch
from fastapi import APIRouter, HTTPException, Request

router = APIRouter()


@router.get("/{text_id}")
async def get_corrections(text_id: str, request: Request) -> dict:
    es: AsyncElasticsearch = request.app.state.corrections_es
    index = os.getenv("ELASTICSEARCH_CORRECTIONS_INDEX", "text-corrections")
    response = await es.search(index=index, query={"term": {"text_id.keyword": text_id}},
                               sort=[{"processed_at": {"order": "desc"}}], size=100)
    items = [hit["_source"] for hit in response["hits"]["hits"]]
    if not items:
        raise HTTPException(status_code=404, detail="No correction results found for this text")
    return {"text_id": text_id, "results": items}
