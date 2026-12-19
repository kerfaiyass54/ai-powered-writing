from contextlib import asynccontextmanager

import pytest
from fastapi.testclient import TestClient

from grammar_service.api.dependencies import get_service
from grammar_service.main import app
from grammar_service.domain.entities.grammar_rule import GrammarRule


class MemoryRepository:
    def __init__(self):
        self.items = {}

    async def create(self, rule):
        self.items[rule.id] = rule
        return rule

    async def get(self, rule_id):
        return self.items.get(rule_id)

    async def list(self, *, page, size, level, query, sort_by, sort_order):
        items = list(self.items.values())
        if level:
            items = [item for item in items if item.level == level]
        if query:
            items = [item for item in items if query.casefold() in (item.title + item.description).casefold()]
        items.sort(key=lambda item: getattr(item, sort_by if sort_by not in ("createdAt", "updatedAt") else
                                           ("created_at" if sort_by == "createdAt" else "updated_at")),
                   reverse=sort_order == "desc")
        total = len(items)
        offset = (page - 1) * size
        return items[offset:offset + size], total

    async def update(self, rule):
        if rule.id not in self.items:
            return None
        self.items[rule.id] = rule
        return rule

    async def delete(self, rule_id):
        return self.items.pop(rule_id, None) is not None


@pytest.fixture
def client():
    repository = MemoryRepository()
    from grammar_service.application.services.grammar_rule_service import GrammarRuleService
    app.dependency_overrides[get_service] = lambda: GrammarRuleService(repository)
    @asynccontextmanager
    async def no_lifespan(_app):
        yield

    previous_lifespan = app.router.lifespan_context
    app.router.lifespan_context = no_lifespan
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.router.lifespan_context = previous_lifespan
        app.dependency_overrides.clear()


def test_grammar_rule_crud_and_pagination(client):
    payload = {"title": "Past simple", "description": "Use for completed actions.", "level": "beginner"}
    created = client.post("/api/v1/grammar-rules", json=payload)
    assert created.status_code == 201
    rule_id = created.json()["id"]

    listed = client.get("/api/v1/grammar-rules?page=1&size=1&level=beginner&sortBy=title&sortOrder=asc")
    assert listed.status_code == 200
    assert listed.json()["total"] == 1
    assert listed.json()["pages"] == 1
    assert len(listed.json()["items"]) == 1

    changed = client.put(f"/api/v1/grammar-rules/{rule_id}", json={**payload, "level": "medium"})
    assert changed.status_code == 200
    assert changed.json()["level"] == "medium"

    assert client.get(f"/api/v1/grammar-rules/{rule_id}").status_code == 200
    assert client.delete(f"/api/v1/grammar-rules/{rule_id}").status_code == 204
    assert client.get(f"/api/v1/grammar-rules/{rule_id}").status_code == 404


def test_invalid_level_is_rejected(client):
    response = client.post("/api/v1/grammar-rules", json={
        "title": "Rule", "description": "Description", "level": "expert"
    })
    assert response.status_code == 422
