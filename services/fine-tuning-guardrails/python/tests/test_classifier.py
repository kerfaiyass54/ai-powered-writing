import asyncio
import unittest

from guardrails_service.classifier import ModerationEngine, redact

class ModerationEngineTests(unittest.TestCase):
    def test_private_data_is_blocked_and_redacted(self):
        text = "Contact me at person@example.com"
        result = asyncio.run(ModerationEngine().classify(text, []))
        self.assertEqual(result["decision"], "block")
        self.assertIn("[REDACTED]", result["redacted_text"])
        self.assertNotIn("person@example.com", result["redacted_text"])

    def test_admin_policy_blocks_matching_content(self):
        policies = [{"name": "blocked phrase", "category": "profanity",
          "pattern": r"forbidden phrase", "severity": 4, "enabled": True}]
        result = asyncio.run(ModerationEngine().classify("this is a forbidden phrase", policies))
        self.assertFalse(result["allowed"])
        self.assertIn("profanity", result["categories"])

    def test_disabled_policy_is_ignored(self):
        policies = [{"name": "inactive", "category": "violence",
          "pattern": r"dangerous phrase", "severity": 5, "enabled": False}]
        result = asyncio.run(ModerationEngine().classify("dangerous phrase", policies))
        self.assertEqual(result["decision"], "allow")

    def test_iban_like_value_is_redacted(self):
        value = "DE89370400440532013000"
        self.assertNotIn(value, redact(f"IBAN: {value}"))

if __name__ == "__main__":
    unittest.main()
