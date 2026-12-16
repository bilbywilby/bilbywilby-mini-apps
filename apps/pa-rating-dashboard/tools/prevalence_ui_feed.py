from __future__ import annotations

import json
import os
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from dark_pattern_guard import DarkPatternLedger


PUBLIC_AUDIT_BANNER_HEADLINE = (
    "PUBLIC AUDIT ALERT: DATA POISONING, DARK PATTERNS & REDOS DETECTION ACTIVE"
)

PUBLIC_AUDIT_BANNER_BODY = (
    "THIS PUBLIC AUDIT INTERFACE MONITORS BILLING AND CLAIMS DATA FOR STATISTICAL "
    "BASELINE POISONING, RATIONALE MASKING, REPLAY INGESTION, PATH TRAVERSAL, "
    "REGEX BACKTRACKING (REDOS), AND TEMPORAL VERSION MISMATCHES. EVERY DETECTED "
    "PATTERN OR NON-ANOMALY TRAP IS LOGGED LOUDLY AND RECORDED IN "
    "DARK_PATTERN_PREVALENCE BY INSURER, DATE, MEDICAL CODE, AND REDOS/CARC COUNTS."
)


def build_prevalence_ui_payload(ledger: DarkPatternLedger) -> dict[str, Any]:
    rows = ledger.conn.execute(
        """
        SELECT
            trap_category,
            signal_code,
            insurer_name,
            service_date,
            medical_code,
            carc_code,
            hit_count,
            redos_hit_count,
            carc_hit_count,
            first_seen_utc,
            last_seen_utc,
            last_detail
        FROM dark_pattern_prevalence
        ORDER BY
            redos_hit_count DESC,
            carc_hit_count DESC,
            hit_count DESC,
            insurer_name ASC,
            service_date DESC,
            medical_code ASC
        """
    ).fetchall()

    items = [dict(r) for r in rows]
    totals = ledger.total_redos_and_carc_prevalence()
    distinct_insurers = sorted({item["insurer_name"] for item in items if item.get("insurer_name")})
    distinct_codes = sorted({item["medical_code"] for item in items if item.get("medical_code")})
    distinct_categories = sorted({item["trap_category"] for item in items if item.get("trap_category")})

    return {
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "banner": {
            "headline": PUBLIC_AUDIT_BANNER_HEADLINE,
            "body": PUBLIC_AUDIT_BANNER_BODY,
            "active": True,
        },
        "summary": {
            "total_hits": totals["total_hits"],
            "total_redos_hits": totals["total_redos_hits"],
            "total_carc_hits": totals["total_carc_hits"],
            "distinct_insurers_count": len(distinct_insurers),
            "distinct_medical_codes_count": len(distinct_codes),
            "distinct_rows_count": len(items),
        },
        "filters": {
            "insurers": distinct_insurers,
            "medical_codes": distinct_codes,
            "trap_categories": distinct_categories,
        },
        "rows": items,
    }


def write_prevalence_ui_json(ledger: DarkPatternLedger, out_path: str | Path) -> Path:
    target = Path(out_path)
    target.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    payload = build_prevalence_ui_payload(ledger)
    fd, tmp_name = tempfile.mkstemp(prefix=".prevalence_ui_", suffix=".json", dir=str(target.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            json.dump(payload, handle, indent=2, sort_keys=True)
            handle.write("\n")
            handle.flush()
            os.fsync(handle.fileno())
        os.chmod(tmp_name, 0o600)
        os.replace(tmp_name, target)
    except Exception:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise
    return target
