from grammar_service.application.services.grammar_rule_service import GrammarRuleService
from grammar_service.infrastructure.persistence.mongo_grammar_rule_repository import MongoGrammarRuleRepository


def get_service() -> GrammarRuleService:
    from grammar_service.main import repository
    return GrammarRuleService(repository)
