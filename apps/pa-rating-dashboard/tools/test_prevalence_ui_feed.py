import json
import tempfile
import unittest
from decimal import Decimal
from pathlib import Path

from dark_pattern_guard import ClaimRecord, DarkPatternLedger
from prevalence_ui_feed import (
    PUBLIC_AUDIT_BANNER_HEADLINE,
    build_prevalence_ui_payload,
    write_prevalence_ui_json,
)


class TestPrevalenceUIFeed(unittest.TestCase):
    def test_payload_exposes_all_caps_banner_and_redos_carc_counts(self) -> None:
        ledger = DarkPatternLedger(":memory:", alert_sink=lambda _: None)
        ledger.audit_claim(
            ClaimRecord(
                claim_id="CLM-UI-1",
                insurer_name="Keystone Shield Health",
                service_date="2026-06-10",
                medical_code="99213",
                billed_amount=Decimal("200.00"),
                allowed_amount=Decimal("120.00"),
                paid_amount=Decimal("0.00"),
                denial_reason="N/A",
                carc_code="CARC-96",
                raw_narrative="(" * 17000,
            )
        )

        payload = build_prevalence_ui_payload(ledger)
        self.assertEqual(payload["banner"]["headline"], PUBLIC_AUDIT_BANNER_HEADLINE)
        self.assertGreaterEqual(payload["summary"]["total_redos_hits"], 1)
        self.assertGreaterEqual(payload["summary"]["total_carc_hits"], 1)
        self.assertTrue(
            any(
                r["insurer_name"] == "Keystone Shield Health"
                and r["service_date"] == "2026-06-10"
                and r["medical_code"] == "99213"
                and r["carc_code"] == "CARC-96"
                for r in payload["rows"]
            )
        )

    def test_atomic_json_export_sets_0600_mode(self) -> None:
        ledger = DarkPatternLedger(":memory:", alert_sink=lambda _: None)
        with tempfile.TemporaryDirectory() as tmp:
            out_file = Path(tmp) / "prevalence_ui.json"
            written = write_prevalence_ui_json(ledger, out_file)
            self.assertTrue(written.exists())
            self.assertEqual(written.stat().st_mode & 0o777, 0o600)
            loaded = json.loads(written.read_text(encoding="utf-8"))
            self.assertIn("summary", loaded)
            self.assertIn("rows", loaded)


if __name__ == "__main__":
    unittest.main()
