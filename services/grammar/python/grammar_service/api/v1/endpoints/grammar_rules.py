from math import ceil
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, ConfigDict, Field, field_validator

from grammar_service.api.dependencies import get_service
from grammar_service.application.services.grammar_rule_service import GrammarRuleNotFoundError, GrammarRuleService
from grammar_service.domain.entities.grammar_rule import GrammarRule, RuleLevel

router = APIRouter()


class GrammarRulePayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: str = Field(min_length=1, max_length=180)
    description: str = Field(min_length=1, max_length=3000)
    level: RuleLevel

    @field_validator("title", "description")
    @classmethod
    def reject_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("must not be blank")
        return value


def page_result(items: list[GrammarRule], total: int, page: int, size: int) -> dict:
    return {"items": items, "page": page, "size": size, "total": total,
            "pages": ceil(total / size) if total else 0}


@router.post("", response_model=GrammarRule, status_code=status.HTTP_201_CREATED)
async def create_rule(payload: GrammarRulePayload, service: GrammarRuleService = Depends(get_service)):
    return await service.create(**payload.model_dump())


@router.get("", response_model=dict)
async def list_rules(
    page: int = Query(1, ge=1), size: int = Query(20, ge=1, le=100),
    level: RuleLevel | None = None, q: str | None = Query(None, min_length=1, max_length=180),
    sort_by: Literal["title", "level", "createdAt", "updatedAt"] = Query("createdAt", alias="sortBy"),
    sort_order: Literal["asc", "desc"] = Query("desc", alias="sortOrder"),
    service: GrammarRuleService = Depends(get_service),
):
    items, total = await service.list(page=page, size=size, level=level, query=q,
                                      sort_by=sort_by, sort_order=sort_order)
    return page_result(items, total, page, size)


@router.get("/{rule_id}", response_model=GrammarRule)
async def get_rule(rule_id: str, service: GrammarRuleService = Depends(get_service)):
    try:
        return await service.get(rule_id)
    except GrammarRuleNotFoundError:
        raise HTTPException(status_code=404, detail="Grammar rule not found") from None


@router.put("/{rule_id}", response_model=GrammarRule)
async def update_rule(rule_id: str, payload: GrammarRulePayload, service: GrammarRuleService = Depends(get_service)):
    try:
        return await service.update(rule_id, **payload.model_dump())
    except GrammarRuleNotFoundError:
        raise HTTPException(status_code=404, detail="Grammar rule not found") from None


@router.delete("/{rule_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_rule(rule_id: str, service: GrammarRuleService = Depends(get_service)):
    try:
        await service.delete(rule_id)
    except GrammarRuleNotFoundError:
        raise HTTPException(status_code=404, detail="Grammar rule not found") from None
