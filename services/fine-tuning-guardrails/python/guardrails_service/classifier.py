import hashlib
import re
from dataclasses import dataclass
from typing import Any

from .models import Category

BUILTIN_PATTERNS: dict[Category, list[tuple[str, str, int]]] = {
    Category.PRIVATE_DATA: [
        ("email", r"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b", 4),
        ("iban", r"\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b", 5),
        ("payment_card", r"\b(?:\d[ -]*?){13,19}\b", 5),
        ("password_assignment", r"(?i)\b(password|passwd|secret|api[_ -]?key)\s*[:=]\s*\S+", 5),
        ("phone", r"(?<!\w)(?:\+?\d[ .()-]?){8,15}(?!\w)", 3),
    ],
}

@dataclass
class Finding:
    category: str
    rule: str
    severity: int
    source: str
    action: str

def redact(text: str) -> str:
    patterns = [
        r"\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b",
        r"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b",
        r"(?i)\b(password|passwd|secret|api[_ -]?key)\s*[:=]\s*\S+",
        r"(?<!\w)(?:\+?\d[ .()-]?){8,15}(?!\w)",
        r"\b(?:\d[ -]*?){13,19}\b",
    ]
    for pattern in patterns:
        text = re.sub(pattern, "[REDACTED]", text, flags=re.IGNORECASE)
    return text

class ModerationEngine:
    async def classify(self, text: str, policies: list[dict[str, Any]]) -> dict[str, Any]:
        findings: list[Finding] = []
        for category, entries in BUILTIN_PATTERNS.items():
            for name, pattern, severity in entries:
                if re.search(pattern, text, re.IGNORECASE):
                    findings.append(Finding(category.value, name, severity, "builtin",
                                            "block" if severity >= 4 else "review"))
        for policy in policies:
            if not policy.get("enabled", True):
                continue
            try:
                if re.search(policy["pattern"], text, re.IGNORECASE):
                    action = policy.get("action", "block")
                    if action == "allow":
                        continue
                    findings.append(Finding(
                        policy["category"], policy["name"],
                        int(policy.get("severity", 3)), "admin_policy", action
                    ))
            except (KeyError, re.error, TypeError, ValueError):
                continue

        unique = {(f.category, f.rule): f for f in findings}
        findings = list(unique.values())
        blocked = any(f.action == "block" for f in findings)
        needs_review = any(f.action == "review" for f in findings) and not blocked
        return {
            "allowed": not blocked and not needs_review,
            "decision": "block" if blocked else ("review" if needs_review else "allow"),
            "categories": sorted({f.category for f in findings}),
            "findings": [f.__dict__ for f in findings],
            "content_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
            "redacted_text": redact(text),
        }
