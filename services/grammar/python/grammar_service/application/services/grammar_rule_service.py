from datetime import datetime, timezone
from uuid import uuid4

from grammar_service.domain.entities.grammar_rule import GrammarRule, RuleLevel
from grammar_service.domain.repositories.grammar_rule_repository import GrammarRuleRepository


class GrammarRuleNotFoundError(Exception):
    pass


class GrammarRuleService:
    def __init__(self, repository: GrammarRuleRepository) -> None:
        self.repository = repository

    async def create(self, *, title: str, description: str, level: RuleLevel) -> GrammarRule:
        now = datetime.now(timezone.utc)
        return await self.repository.create(GrammarRule(
            id=str(uuid4()), title=title.strip(), description=description.strip(),
            level=level, createdAt=now, updatedAt=now,
        ))

    async def get(self, rule_id: str) -> GrammarRule:
        rule = await self.repository.get(rule_id)
        if rule is None:
            raise GrammarRuleNotFoundError(rule_id)
        return rule

    async def list(self, **filters):
        return await self.repository.list(**filters)

    async def update(self, rule_id: str, *, title: str, description: str, level: RuleLevel) -> GrammarRule:
        current = await self.get(rule_id)
        updated = current.model_copy(update={
            "title": title.strip(), "description": description.strip(), "level": level,
            "updated_at": datetime.now(timezone.utc),
        })
        result = await self.repository.update(updated)
        if result is None:
            raise GrammarRuleNotFoundError(rule_id)
        return result

    async def delete(self, rule_id: str) -> None:
        if not await self.repository.delete(rule_id):
            raise GrammarRuleNotFoundError(rule_id)
