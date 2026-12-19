from datetime import datetime, timezone
from uuid import uuid4
from fastapi import APIRouter, HTTPException, Query, Request, status
from pydantic import BaseModel, Field, ConfigDict
from math import ceil

router = APIRouter()

class DraftInput(BaseModel):
    creatorId: str = Field(min_length=1, max_length=128)
    content: str = Field(min_length=1, max_length=200000)
class PredictionInput(BaseModel):
    idCreator: str = Field(min_length=1, max_length=128)
    textId: str = Field(min_length=1, max_length=128)
    sentimentIds: list[str] = Field(min_length=1, max_length=50)
class MistakeInput(BaseModel):
    idcreator: str = Field(min_length=1, max_length=128)
    idtext: str = Field(min_length=1, max_length=128)
    correction_description: str = Field(min_length=1, max_length=4000)

async def _page(collection, page:int, size:int, query:dict):
    total=await collection.count_documents(query)
    cursor=collection.find(query).sort([("date",-1),("_id",-1)]).skip((page-1)*size).limit(size)
    items=[]
    async for doc in cursor:
        doc["id"]=str(doc.pop("_id")); items.append(doc)
    return {"items":items,"page":page,"size":size,"total":total,"pages":ceil(total/size) if total else 0}

@router.post("/drafts", status_code=status.HTTP_201_CREATED)
async def create_draft(payload:DraftInput, request:Request):
    doc={"_id":str(uuid4()),"creatorId":payload.creatorId.strip(),"content":payload.content,"date":datetime.now(timezone.utc)}
    await request.app.state.draft_collection.insert_one(doc); doc["id"]=doc.pop("_id"); return doc

@router.get("/drafts")
async def list_drafts(request:Request, creatorId:str|None=None, page:int=Query(1,ge=1), size:int=Query(10,ge=1,le=100)):
    return await _page(request.app.state.draft_collection,page,size,{"creatorId":creatorId} if creatorId else {})

@router.delete("/drafts/{draft_id}",status_code=status.HTTP_204_NO_CONTENT)
async def delete_draft(draft_id:str,request:Request):
    result=await request.app.state.draft_collection.delete_one({"_id":draft_id})
    if not result.deleted_count: raise HTTPException(404,"Draft not found")

@router.post("/predictions",status_code=status.HTTP_201_CREATED)
async def create_prediction(payload:PredictionInput,request:Request):
    if not await request.app.state.text_repository.get(payload.textId): raise HTTPException(404,"Text not found")
    ids=list(dict.fromkeys(payload.sentimentIds))
    found=await request.app.state.sentiment_collection.count_documents({"_id":{"$in":ids}})
    if found!=len(ids): raise HTTPException(422,"One or more sentimentIds do not exist")
    doc={"_id":str(uuid4()),"idCreator":payload.idCreator,"textId":payload.textId,"sentimentIds":ids}
    await request.app.state.prediction_collection.insert_one(doc); doc["id"]=doc.pop("_id"); return doc

@router.get("/predictions")
async def list_predictions(request:Request,textId:str|None=None,page:int=Query(1,ge=1),size:int=Query(10,ge=1,le=100)):
    return await _page(request.app.state.prediction_collection,page,size,{"textId":textId} if textId else {})

@router.post("/mistakes",status_code=status.HTTP_201_CREATED)
async def create_mistake(payload:MistakeInput,request:Request):
    if not await request.app.state.text_repository.get(payload.idtext): raise HTTPException(404,"Text not found")
    doc={"_id":str(uuid4()),"idcreator":payload.idcreator,"idtext":payload.idtext,"correction_description":payload.correction_description}
    await request.app.state.mistake_collection.insert_one(doc); doc["id"]=doc.pop("_id"); return doc

@router.get("/mistakes")
async def list_mistakes(request:Request,idtext:str|None=None,page:int=Query(1,ge=1),size:int=Query(10,ge=1,le=100)):
    return await _page(request.app.state.mistake_collection,page,size,{"idtext":idtext} if idtext else {})
