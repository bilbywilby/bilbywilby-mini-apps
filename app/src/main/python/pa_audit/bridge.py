from __future__ import annotations

import json
from datetime import date, datetime, timezone
from typing import Any

SCHEMA_VERSION = 1


def _error_payload(claim_id: str, code: str, message: str) -> str:
    return json.dumps(
        {
            "schema_version": SCHEMA_VERSION,
            "claim_id": claim_id,
            "generated_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "status": "error",
            "sol": None,
            "findings": [],
            "error": {"code": code, "message": message},
        },
        separators=(",", ":"),
    )


def run_audit_json(request_json: str) -> str:
    claim_id = "unknown"
    try:
        req: dict[str, Any] = json.loads(request_json)
        claim_id = str(req.get("claim_id") or "unknown")
        if req.get("schema_version") != SCHEMA_VERSION:
            return _error_payload(claim_id, "SCHEMA_MISMATCH", "Unsupported request schema_version")

        # Replace with your actual pa_audit engine call (ensure PII scrubbing precedes logging).
        service_date = date.fromisoformat(str(req["service_date"]))
        deadline_date = date(service_date.year + 4, service_date.month, service_date.day)
        days_remaining = (deadline_date - date.today()).days

        payload = {
            "schema_version": SCHEMA_VERSION,
            "claim_id": claim_id,
            "generated_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "status": "ok",
            "sol": {
                "statute": "42 Pa.C.S. § 5525(a)",
                "service_date": service_date.isoformat(),
                "deadline_date": deadline_date.isoformat(),
                "days_remaining": days_remaining,
                "urgency": "critical" if days_remaining <= 90 else "normal",
            },
            "findings": [],
            "error": None,
        }
        return json.dumps(payload, separators=(",", ":"))
    except Exception as exc:  # noqa: BLE001
        return _error_payload(claim_id, "AUDIT_FAILURE", type(exc).__name__)