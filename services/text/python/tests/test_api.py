from __future__ import annotations

from httpx import ASGITransport, AsyncClient
import pytest

from text_service.domain.entities.text import TextEntity
from text_service.main import create_app


class MemoryRepository:
    def __init__(self) -> None:
        self.items: dict[str, TextEntity] = {}

    async def create(self, text: TextEntity) -> TextEntity:
        self.items[text.id] = text
        return text

    async def get(self, text_id: str) -> TextEntity | None:
        return self.items.get(text_id)

    async def list(self, *, creator_id: str | None, date_from: str | None, date_to: str | None,
                   page: int, size: int, sort_by: str, sort_order: str) -> tuple[list[TextEntity], int]:
        values = list(self.items.values())
        if creator_id:
            values = [value for value in values if value.creator_id == creator_id]
        values.sort(key=lambda value: getattr(value, "title" if sort_by == "title" else "date"),
                    reverse=sort_order == "desc")
        total = len(values)
        start = (page - 1) * size
        return values[start:start + size], total

    async def search(self, query: str, *, creator_id: str | None, date_from: str | None, date_to: str | None,
                     page: int, size: int, sort_by: str, sort_order: str) -> tuple[list[TextEntity], int]:
        values = [value for value in self.items.values() if query.casefold() in value.content.casefold()]
        if creator_id:
            values = [value for value in values if value.creator_id == creator_id]
        total = len(values)
        start = (page - 1) * size
        return values[start:start + size], total

    async def update(self, text: TextEntity) -> TextEntity | None:
        if text.id not in self.items:
            return None
        self.items[text.id] = text
        return text

    async def delete(self, text_id: str) -> bool:
        return self.items.pop(text_id, None) is not None


@pytest.mark.asyncio
async def test_text_http_lifecycle() -> None:
    app = create_app()
    app.state.text_repository = MemoryRepository()

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        created = await client.post("/api/v1/texts", json={
            "title": "A first draft",
            "description": "Notes",
            "content": "  The original text  ",
            "creatorId": "creator-7",
        })
        assert created.status_code == 201
        payload = created.json()
        assert set(payload) == {"id", "title", "description", "content", "creatorId", "date"}
        assert payload["content"] == "  The original text  "

        text_id = payload["id"]
        updated = await client.patch(f"/api/v1/texts/{text_id}", json={"description": None})
        assert updated.status_code == 200
        assert updated.json()["description"] is None

        listed = await client.get("/api/v1/texts", params={
            "creatorId": "creator-7", "page": 1, "size": 1,
            "sortBy": "title", "sortOrder": "asc",
        })
        assert listed.status_code == 200
        assert listed.json()["page"] == 1
        assert listed.json()["size"] == 1
        assert listed.json()["total"] == 1
        assert listed.json()["pages"] == 1
        assert len(listed.json()["items"]) == 1

        deleted = await client.delete(f"/api/v1/texts/{text_id}")
        assert deleted.status_code == 204
        missing = await client.get(f"/api/v1/texts/{text_id}")
        assert missing.status_code == 404


@pytest.mark.asyncio
async def test_csv_preview_extracts_text_records() -> None:
    app = create_app()
    csv_content = (
        "title,description,content,creatorId\\n"
        "First,Intro,The first text,creator-1\\n"
        "Second,,The second text,creator-2\\n"
    )
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.post(
            "/api/v1/texts/import/csv/preview",
            files={"file": ("texts.csv", csv_content.encode(), "text/csv")},
        )
    assert response.status_code == 200
    payload = response.json()
    assert payload["totalRows"] == 2
    assert payload["validRows"] == 2
    assert payload["invalidRows"] == 0
    assert payload["items"][0]["text"]["creatorId"] == "creator-1"


@pytest.mark.asyncio
async def test_csv_preview_reports_missing_columns() -> None:
    app = create_app()
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.post(
            "/api/v1/texts/import/csv/preview",
            files={"file": ("bad.csv", b"title,content\\nTitle,Body\\n", "text/csv")},
        )
    assert response.status_code == 422
    assert "missingColumns" in response.json()["detail"]
