from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BRIDGE_DIR = ROOT / "app" / "src" / "main" / "python"
FIXTURES_DIR = Path(__file__).resolve().parent / "fixtures"

if str(BRIDGE_DIR) not in sys.path:
    sys.path.insert(0, str(BRIDGE_DIR))

from pa_audit import bridge  # noqa: E402


def test_ok_golden_fixture_matches_contract() -> None:
    golden = json.loads((FIXTURES_DIR / "audit_bundle_ok.v1.json").read_text(encoding="utf-8"))
    request_json = json.dumps(
        {
            "schema_version": 1,
            "claim_id": golden["claim_id"],
            "service_date": golden["sol"]["service_date"],
        }
    )

    raw_resp = bridge.run_audit_json(request_json)
    actual = json.loads(raw_resp)

    assert actual["schema_version"] == golden["schema_version"] == 1
    assert actual["claim_id"] == golden["claim_id"]
    assert actual["status"] == "ok"
    assert actual["error"] is None
    assert actual["sol"]["statute"] == golden["sol"]["statute"]
    assert actual["sol"]["deadline_date"] == golden["sol"]["deadline_date"]
    assert isinstance(actual["sol"]["days_remaining"], int)
    assert isinstance(actual["findings"], list)


def test_schema_mismatch_returns_error_envelope() -> None:
    golden_err = json.loads((FIXTURES_DIR / "audit_bundle_error.v1.json").read_text(encoding="utf-8"))
    bad_request = json.dumps(
        {
            "schema_version": 999,
            "claim_id": golden_err["claim_id"],
            "service_date": "2025-03-10",
        }
    )

    actual = json.loads(bridge.run_audit_json(bad_request))

    assert actual["schema_version"] == 1
    assert actual["claim_id"] == golden_err["claim_id"]
    assert actual["status"] == "error"
    assert actual["sol"] is None
    assert actual["findings"] == []
    assert actual["error"]["code"] == "SCHEMA_MISMATCH"