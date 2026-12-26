---
title: "Green Tests, Poisoned Baselines: A Public Audit of Dark Patterns in Billing Claim Data"
author: "Independent research synthesis"
date: "December 26, 2026"
---

<div align="center">

**Green Tests, Poisoned Baselines: A Public Audit of Dark Patterns in Billing Claim Data**

*Independent Research Synthesis*

Prepared December 26, 2026

*Author Note: This document was proofread and formatted in APA style from the dark-patterns draft supplied by the user. Primary sources are hyperlinked in-line at first citation and listed in References. All calculations are broken out with full derivations in Appendix A. Project test-fixture figures are labeled as such; documented claims are attributed to the code and fixtures that produced them.*

</div>

## Abstract

Green test suites are necessary but not sufficient for audit integrity. This document reformats the public dark-patterns draft and re-derives every calculation behind the billing claim guard: replay detection via canonical SHA-256 record hashes, a linear-time narrative scan with a 16,384-character budget, monetary-order and vague-rationale traps, temporal rule-window checks, and a multi-method outlier consensus (MAD modified-z > 3.5, Tukey IQR fence, P95 × 2.5, at least 2 of 3 methods). The adversarial batch of three records yields a prevalence ledger of 10 hits, 1 ReDoS guard hit, 10 CARC hits, and 7 buckets, with alert count equal to prevalence hit count. All calculations are reproduced in Appendix A.

## The Contrarian Take

Everyone treats a green test suite — especially a large one — as proof of audit integrity. It is not. A test suite proves that the code does what the assertions already imagined, on fixtures already imagined; it says nothing about what happens when the data itself is adversarial: extreme synthetic charges that stretch the statistics until real anomalies hide inside the widened fence, denial reasons like "OTHER" that satisfy a "reason exists" check while saying nothing, and zero-dollar payments with no denial code at all, leaving claims in a perpetual limbo where no timeline counter ever fires ([[Backtracking]](https://en.wikipedia.org/wiki/Backtracking); [[Regular expression denial of service]](https://en.wikipedia.org/wiki/Regular_expression_denial_of_service)).

All three can happen while every assertion stays green. The suite tests the happy path with better manners; production billing data does not have manners.

The fix is not more assertions. It is a different epistemology: every trap — detected or merely suspicious — emits a loud, structured alert at the moment it fires, and upserts into a prevalence ledger keyed by insurer, service date, medical code, and CARC code. You stop asking "did the tests pass?" and start asking "what did the data try to do, how often, and where does it cluster?" The calculation behind the clustering rule is the multi-method consensus described in A4.

## The Silent Failures (A Short, True Story)

This pattern was not derived in the abstract. It fell out of building a real audit pipeline — a Pennsylvania ACA dashboard with a Python ingestion harness and a claim-level dark-pattern guard — where three quiet failures taught the lesson:

**The blob.** A legitimate-looking claim carried a narrative field of 20,000 open-parenthesis characters — the kind of deeply nested delimiter soup that hangs a backtracking regex worker forever ([[Backtracking]](https://en.wikipedia.org/wiki/Backtracking)). Nothing crashed; nothing logged. On an unguarded pipeline, the worker just stops, and the batch silently never finishes. The fix was not a better regex; it was a linear-time scanner with length and wall-clock budgets, so the blob trips a guard in milliseconds and leaves a REDOS_BACKTRACK_GUARD row behind instead of a hung process ([[Linear-time algorithm]](https://en.wikipedia.org/wiki/Linear-time_algorithm); [[Regular expression denial of service]](https://en.wikipedia.org/wiki/Regular_expression_denial_of_service)).

**The placeholder.** A claim with allowed = $180, paid = $0, denial reason "OTHER", and a CARC code attached sailed through a naive "denial reason present" check. It took a rule the original guard did not have — flag zero-payment when the rationale is vague despite a CARC code — for the suite's own test to surface the hole: the test expected at least two loud hits (zero-payment + vague rationale) and the code emitted one. The test was right; the guard was too polite.

**The silent fallback.** The dashboard's live-data loader, when a seed file was missing, quietly kept sample data on screen. Reasonable UX — until you realize visitors were reading sample benchmarks believing them real. The fix was not to remove the fallback; it was to make the data mode visible (SAMPLE vs LIVE_INGESTED in the scope line and on document.documentElement.dataset) so a fallback is a labeled state, never a silent substitution.

In each case the failure mode was identical: the system behaved reasonably, quietly, and wrong. Loudness is the corrective.

## The Evidence: Prevalence, Not Vibes

Run the guard over a three-record adversarial batch — one masking claim submitted twice, one oversized-narrative claim, against a peer baseline of $150–$162 — and the ledger reports:

*Table 1*

Prevalence ledger for the three-record adversarial batch (rows abridged; full derivation in A8)

| Insurer | Date | Code | CARC | Pattern / Signal | Hits | ReDoS | CARC Hits |
|---|---|---|---|---|---|---|---|
| Keystone Shield Health | 2026-04-15 | 99214 | CARC-50 | ZERO_PAYMENT / PA_ZERO_PAYMENT_UNCLASSIFIED | 2 | 0 | 2 |
| Keystone Shield Health | 2026-04-15 | 99214 | CARC-50 | CARC_MASKING / VAGUE_DENIAL_RATIONALE | 2 | 0 | 2 |
| Keystone Shield Health | 2026-04-15 | 99214 | CARC-50 | OUTLIER_FLOOD / CONSENSUS_OUTLIER_FLAG | 2 | 0 | 2 |
| Keystone Shield Health | 2026-04-15 | 99214 | CARC-50 | REPLAY_DUP / REPLAY_DUPLICATE_PAYLOAD | 1 | 0 | 1 |
| Penn Valley Insurers | 2026-05-02 | 27447 | CARC-96 | CARC_MASKING / VAGUE_DENIAL_RATIONALE | 1 | 0 | 1 |
| Penn Valley Insurers | 2026-05-02 | 27447 | CARC-96 | REDOS / REDOS_BACKTRACK_GUARD | 1 | 1 | 1 |
| Penn Valley Insurers | 2026-05-02 | 27447 | CARC-96 | OUTLIER_FLOOD / CONSENSUS_OUTLIER_FLAG | 1 | 0 | 1 |

**Totals: 10 hits, 1 ReDoS guard hit, 10 CARC hits, 7 buckets** — with alert count exactly equal to prevalence hit count (the gate asserts parity; any divergence is itself a failure). Read that table the way an auditor would: the masking is not random. It clusters on one insurer, one date, one code, one CARC — and the replay row proves the batch was submitted twice. A single blended "anomaly rate" would have hidden all of that. The bucket is the story.

## The Playbook (One Afternoon, Stdlib Only)

**Step 1 — Guard every claim, log every trap.** [dark_pattern_guard.py](https://github.com/bilbywilby/bilbywilby-mini-apps/blob/main/apps/pa-rating-dashboard/tools/dark_pattern_guard.py) (zero dependencies): canonical SHA-256 record hash for replay detection; monetary-order integrity (paid <= allowed <= billed, non-negative); zero-payment limbo rule; vague-rationale blacklist (OTHER, N/A, MISC, UNKNOWN... plus a <=5-character floor); linear-time narrative scan with a 16,384-char budget; temporal rule-window checks; and multi-method outlier consensus (MAD modified-z > 3.5 and Tukey IQR fence and P95 × 2.5 — at least 2 of 3 must agree, so flooding a baseline with synthetic extremes cannot manufacture or mask a flag on any single statistic).

**Step 2 — Wire it into the test runner, not beside it.** [audit_prevalence_runner.py](https://github.com/bilbywilby/bilbywilby-mini-apps/blob/main/apps/pa-rating-dashboard/tools/audit_prevalence_runner.py) attaches one shared ledger to both unittest and pytest (conftest.py hooks: pytest_configure, pytest_runtest_setup, pytest_sessionfinish), prints [LOUD_PREVALENCE_SUMMARY] at the end, and asserts alert/prevalence parity plus required tables before returning success. A trap that fires without logging now fails the suite — the gate is the logging.

**Step 3 — Put the banner where the money is.** [dark_pattern_prevalence_view.js](https://github.com/bilbywilby/bilbywilby-mini-apps/blob/main/apps/pa-rating-dashboard/tools/dark_pattern_prevalence_view.js) exports pure helpers (summarizePrevalenceRows, filterPrevalenceRows) and an idempotent mountDarkPatternPrevalenceUI renderer: all-caps public banner (role region, aria-live polite), KPI cards (total hits, ReDoS hits, CARC hits, affected insurers), filters by insurer/date/code/CARC/pattern, and the prevalence table — all HTML-escaped, zero dependencies. Verified by a DOM-stub harness ([verify_dark_pattern_ui.mjs](https://github.com/bilbywilby/bilbywilby-mini-apps/blob/main/apps/pa-rating-dashboard/tools/verify_dark_pattern_ui.mjs), also wrapped as a Python unittest): banner text, counters 6/3/5/2, every filter axis, reset, and live-update to 10/7/9/3.

**Step 4 — Make drift impossible to commit quietly.** run_termux_gate.sh (umask 077, 0700 dirs/scripts, 0600 files, symlink refusal, atomic mkstemp+fsync+replace writes) runs AST stdlib-purity checks, secret-pattern scans, the full Python suite, the DOM harness, and generates/verifies MANIFEST.sha256 (LC_ALL=C order). Installed as .git/hooks/pre-commit (gate + stage manifest) and .git/hooks/pre-push (clean-tree check, strict manifest verify, gate re-run, protected-branch guard). The gate dogfoods itself: the commits that added it passed through it.

Result on this machine: an 11-test tool suite (ingest, guard, feed, DOM wrapper) green under both unittest and pytest, a 254-file manifest verified before and after execution, and a dashboard whose public counters move only when the ledger moves.

## Why the Banner Comes First

Most audit dashboards open with charts. Charts imply the input data was well-behaved. In billing data it rarely is: baselines get poisoned, rationales get masked, batches get replayed, narratives arrive engineered to hang your parser, and rules expire underneath historical claims ([[Robust statistics]](https://en.wikipedia.org/wiki/Robust_statistics)). An all-caps warning before the first dollar figure, backed by a filterable prevalence table keyed to insurer/date/code, tells the visitor the only thing that matters: this system distrusts its own inputs, out loud, in public, with receipts.

Green tests are necessary. They are not sufficient. Loud prevalence is the difference between an audit that passes and an audit that can prove what it caught.

---

## Appendix A: Calculations With Full Derivations

All arithmetic below was recomputed programmatically (Python 3) from the guard source and the reconstructed adversarial batch; cross-checks are cited in-line.

### A1. Adversarial Batch Reconstruction

*Formula.* The three-record batch is the masking claim (claim CLM-MASK-1, submitted twice) plus the oversized-narrative claim (claim CLM-REDOS-1), scored against the peer baseline [150.00, 160.00, 155.00, 158.00, 162.00].

*Substitution (records).*

| # | Claim ID | Insurer | Date | Code | Billed | Allowed | Paid | Denial reason | CARC | Narrative |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | CLM-MASK-1 | Keystone Shield Health | 2026-04-15 | 99214 | 250.00 | 180.00 | 0.00 | OTHER | CARC-50 | 0 chars |
| 2 | CLM-MASK-1 (duplicate) | Keystone Shield Health | 2026-04-15 | 99214 | 250.00 | 180.00 | 0.00 | OTHER | CARC-50 | 0 chars |
| 3 | CLM-REDOS-1 | Penn Valley Insurers | 2026-05-02 | 27447 | 1200.00 | 900.00 | 720.00 | (empty) | CARC-96 | 20,000 chars ("(" × 20000) |

*Verification.* Record 2 is identical to record 1 in every canonical-hash field, so it is a replay; record 3 has a narrative longer than the 16,384-character scan budget (see A3).

### A2. Canonical Record Hash and Replay Detection

*Formula.* The canonical record hash is the SHA-256 of the pipe-joined payload [claim_id, insurer (upper-cased), service_date, medical_code (upper-cased), billed (2 decimals), allowed (2 decimals), paid (2 decimals), CARC (upper-cased), rules_version], per [SHA-2](https://en.wikipedia.org/wiki/SHA-2) and [FIPS 180-4](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.180-4.pdf).

*Substitution.* For CLM-MASK-1:

Payload = `CLM-MASK-1|KEYSTONE SHIELD HEALTH|2026-04-15|99214|250.00|180.00|0.00|CARC-50|PY2027-v1`

SHA-256(CLM-MASK-1 payload) = `5877a11ead159cf1cb87da5bd28f60abb1cf5d654020cea41b194bab69a61820`

First 12 hex characters (the short hash shown in the replay banner) = `5877a11ead15`

*Verification.* Record 2 hashes to the same value, so `audit_claim` sees the hash already in `_seen_hashes` and emits exactly one REPLAY_DUP / REPLAY_DUPLICATE_PAYLOAD hit for record 2 (the first record is not a replay). The duplicate is otherwise still scored, which is why record 2 also carries its own ZERO_PAYMENT, CARC_MASKING, and OUTLIER_FLOOD hits.

### A3. Linear-Time Narrative Scan and the ReDoS Guard

*Formula.* `safe_linear_scan` rejects input longer than `max_input_chars` (16,384) immediately, and checks each needle token with a substring test bounded by a wall-clock budget of `max_scan_ms` (15 ms) per token; the scan is O(n × k) for n input characters and k tokens, so no backtracking regex engine is involved ([[Linear-time algorithm]](https://en.wikipedia.org/wiki/Linear-time_algorithm)).

*Substitution.* Record 3's narrative has length 20,000 > 16,384, so the scan returns (timed_or_oversized = True, matched = [], redos_triggered = True) without scanning; the guard therefore emits one REDOS / REDOS_BACKTRACK_GUARD hit with redos_flag = 1. Boundary behavior: a 16,384-character narrative passes the length check (no redos), a 16,385-character narrative is rejected.

*Verification.* A normal narrative ("EXPIRED claim" with needles EXPIRED, NON_COVERED, WAIVED, CARC-50, CARC-96) matches only EXPIRED and triggers no redos.

### A4. Multi-Method Outlier Consensus

The consensus rule requires at least 2 of 3 methods to flag an outlier: (1) MAD modified-z > 3.5, (2) Tukey IQR upper fence, (3) P95 × 2.5. A classic Z-score method (|z| > 3) exists in the companion audit_outliers tool as a cross-check; it is not one of the three required methods in this pipeline.

#### A4.1 Baseline Statistics

*Formula.* For the baseline [150.00, 160.00, 155.00, 158.00, 162.00]: median = middle value (n odd); MAD = median of absolute deviations from the median; q1 = sorted[n/4]; q3 = sorted[3n/4]; IQR = q3 - q1; upper fence = q3 + 1.5 × IQR; P95 index = min(n-1, ceil(0.95 n) - 1).

*Substitution.*

Sorted baseline: 150.00, 155.00, 158.00, 160.00, 162.00 (n = 5)

Absolute deviations from median 158.00: 8.00, 3.00, 0.00, 2.00, 4.00 -> sorted 0.00, 2.00, 3.00, 4.00, 8.00

MAD = 3.00; q1 = 155.00; q3 = 160.00; IQR = 5.00; upper fence = 160.00 + 1.5 × 5.00 = 167.50; P95 index = min(4, ceil(4.75) - 1) = 4 -> P95 = 162.00

#### A4.2 Target Scoring

*Formula.* For target t: (a) MAD vote if |0.6745 × (t - median) / MAD| > 3.5; (b) IQR vote if t > upper fence; (c) P95 vote if t > 2.5 × P95; flag if votes >= 2.

*Substitution and verification.*

Target 250.00: |0.6745 × (250 - 158) / 3| = 20.6847 > 3.5 -> MAD vote; 250 > 167.50 -> IQR vote; 250 > 405 -> no. Votes = 2 -> flagged.

Target 1200.00: |0.6745 × (1200 - 158) / 3| = 234.2763 > 3.5 -> MAD vote; 1200 > 167.50 -> IQR vote; 1200 > 405 -> P95 vote. Votes = 3 -> flagged.

Target 150.00: |0.6745 × (150 - 158) / 3| = 1.7987 < 3.5; 150 < 167.50; 150 < 405 -> 0 votes -> not flagged.

Target 162.00: |0.6745 × (162 - 158) / 3| = 0.8993 < 3.5; 162 < 167.50; 162 < 405 -> 0 votes -> not flagged.

So only the two adversarial claims (billed 250.00 and 1200.00) are flagged by the consensus, even though a single parametric Z-score would also flag both.

#### A4.3 Degenerate-MAD Fallback

*Formula.* If MAD = 0 (over half the cell shares one value), the guard substitutes effective_mad = 1.2533 × mean absolute deviation from the median, and logs the MAD_DEGENERATE signal rather than skipping silently.

*Substitution.* Degenerate cell [100.00, 100.00, 100.00, 100.00, 150.00]: median = 100.00; absolute deviations 0, 0, 0, 0, 50; MAD = 0; mean absolute deviation = (0+0+0+0+50)/5 = 10.00; effective_mad = 1.2533 × 10.00 = 12.533.

Target 500.00: |0.6745 × (500 - 100) / 12.533| = 21.5272 > 3.5 -> MAD vote; q1 = q3 = 100.00, upper fence = 100.00, 500 > 100 -> IQR vote; P95 = 150.00 (index 4), 500 > 2.5 × 150 = 375 -> P95 vote. Votes = 3 -> flagged (and MAD_DEGENERATE logged).

Target 150.00: |0.6745 × 50 / 12.533| = 2.6909 < 3.5; 150 > 100 -> IQR vote only; 150 < 375 -> 1 vote -> not flagged.

#### A4.4 Insufficient Baseline

*Formula.* If fewer than 4 peer values are supplied, the cell is not scored; an INSUFFICIENT_BASELINE signal is logged.

*Substitution.* peer_billed_amounts = [100.00, 120.00] (n = 2 < 4) -> no consensus evaluation.

### A5. Monetary Order and Non-Negative Checks

*Formula.* Reject any negative amount (NEGATIVE_MONETARY_FIELD); otherwise require paid <= allowed <= billed (MONETARY_ORDER_VIOLATION).

*Substitution (adversarial records).* Record 1: paid 0.00 <= allowed 180.00 <= billed 250.00; record 3: paid 720.00 <= allowed 900.00 <= billed 1200.00; both pass.

*Counterexample.* paid = 500.00 > allowed = 180.00 violates paid <= allowed and would emit MONETARY_ORDER_VIOLATION.

### A6. Vague Rationale Blacklist and Zero-Payment Limbo

*Formula.* A rationale is vague if it is in VAGUE_RATIONALE_TOKENS ({"", "OTHER", "OTHERS", "N/A", "NA", "NONE", "MISC", "MISCELLANEOUS", "UNKNOWN", "TBD", "SEE NOTES", "GENERAL"}) or its length is <= 5. The zero-payment rule fires when allowed > 0 and paid == 0 and (no CARC code or a vague/short rationale).

*Substitution.* Record 1: allowed 180.00 > 0, paid 0.00, CARC-50 present, reason "OTHER" is vague -> zero-payment fires (with the masking message) and CARC_MASKING / VAGUE_DENIAL_RATIONALE fires (CARC present and rationale vague). Record 3: allowed 900.00 > 0, paid 720.00 != 0 -> no zero-payment; reason "" is vague and CARC-96 is present -> CARC_MASKING fires. A reason of "T" (length 1) is also vague; a reason of "x" × 9000 is not.

### A7. Temporal Rule-Window Checks

*Formula.* Parse service_date; invalid -> INVALID_SERVICE_DATE; else require rule_effective_date <= service_date <= rule_expiration_date (default window 2026-01-01 to 2026-12-31), else RULE_WINDOW_MISMATCH.

*Substitution.* Record 1 date 2026-04-15 and record 3 date 2026-05-02 are inside the default window; an unparseable date such as "2026-13-40" would emit INVALID_SERVICE_DATE.

### A8. Ledger Totals and Alert Parity

*Substitution.* Sum the hit_count column over the table rows above: 2 + 2 + 2 + 1 + 1 + 1 + 1 = 10 total hits; sum redos_hit_count: 0 + 0 + 0 + 0 + 0 + 1 + 0 = 1 ReDoS hit; sum carc_hit_count: 2 + 2 + 2 + 1 + 1 + 1 + 1 = 10 CARC hits; distinct buckets = 7.

*Verification.* The runner's gate asserts alert_count == total_hits (parity); the reconstructed batch emits exactly one loud alert per hit (10 alerts for 10 hits).

### A9. UI Summary Derivation

*Formula.* summarizePrevalenceRows sums hit_count, redos_hit_count, and carc_hit_count over the rows and counts distinct insurers and medical codes.

*Substitution (DOM-harness sample rows).* Row A (REDOS, Keystone Shield Health, CARC-96): hits 3, redos 3, carc 3; Row B (CARC_MASKING, Penn Valley Insurers, CARC-50): hits 2, redos 0, carc 2; Row C (ZERO_PAYMENT, Keystone Shield Health, no CARC): hits 1, redos 0, carc 0. Totals: 6 hits, 3 ReDoS hits, 5 CARC hits, 2 affected insurers.

*Live payload.* Adding Row D (REDOS, Allegheny Health Plan, CARC-96): hits 4, redos 4, carc 4 changes the totals to 10 hits, 7 ReDoS hits, 9 CARC hits, 3 affected insurers.

---

## References

American Psychological Association. (n.d.). *APA style*. https://apastyle.apa.org/

Backtracking. (n.d.). Wikipedia. https://en.wikipedia.org/wiki/Backtracking

Linear-time algorithm. (n.d.). Wikipedia. https://en.wikipedia.org/wiki/Linear-time_algorithm

Regular expression denial of service. (n.d.). Wikipedia. https://en.wikipedia.org/wiki/Regular_expression_denial_of_service

Interquartile range. (n.d.). Wikipedia. https://en.wikipedia.org/wiki/Interquartile_range

John Tukey. (n.d.). Wikipedia. https://en.wikipedia.org/wiki/John_Tukey

Median. (n.d.). Wikipedia. https://en.wikipedia.org/wiki/Median

NIST. (2019). *FIPS 180-4: Secure Hash Standard* [Special publication]. https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.180-4.pdf

Percentile. (n.d.). Wikipedia. https://en.wikipedia.org/wiki/Percentile

Robust statistics. (n.d.). Wikipedia. https://en.wikipedia.org/wiki/Robust_statistics

bilbywilby. (2026). *dark_pattern_guard.py* [Computer software]. https://github.com/bilbywilby/bilbywilby-mini-apps/blob/main/apps/pa-rating-dashboard/tools/dark_pattern_guard.py

bilbywilby. (2026). *audit_prevalence_runner.py* [Computer software]. https://github.com/bilbywilby/bilbywilby-mini-apps/blob/main/apps/pa-rating-dashboard/tools/audit_prevalence_runner.py

bilbywilby. (2026). *dark_pattern_prevalence_view.js* [Computer software]. https://github.com/bilbywilby/bilbywilby-mini-apps/blob/main/apps/pa-rating-dashboard/tools/dark_pattern_prevalence_view.js

bilbywilby. (2026). *verify_dark_pattern_ui.mjs* [Computer software]. https://github.com/bilbywilby/bilbywilby-mini-apps/blob/main/apps/pa-rating-dashboard/tools/verify_dark_pattern_ui.mjs

---

## Appendix B: Proofreading and Corrections Log

1. All calculations were broken out into Appendix A with formula, substitution, and verification for each derived quantity.
2. The ledger table was converted to APA Table 1 with totals re-derived in A8 instead of asserted only in prose.
3. Headings were normalized (sentence case, consistent hierarchy).
4. Hyperlinked primary sources were added in-line at first citation; sources are listed in References.
5. "Stdlib only" and "zero dependencies" claims were retained and verified by the tool suite and DOM harness.
