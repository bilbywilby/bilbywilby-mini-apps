# Pennsylvania Public Health Insurance Briefing

As of December 25, 2026 (compiled for the bilbywilby daily GitHub briefing)

Pennsylvania's public and publicly subsidized health insurance landscape is entering a major
transition on January 1, 2027, driven by federal H.R. 1 / P.L. 119-21 rules, the expiration of
enhanced ACA premium tax credits, and Pennsylvania Department of Human Services (DHS) operational
changes.

## 1. Program Architecture & Eligibility Matrix

| Program | Administering Body | Enrollment Window | Core Eligibility & Structure | Delivery / Network Model |
|---|---|---|---|---|
| Medicaid / Medical Assistance (MA) | PA DHS (dhs.pa.gov/COMPASS) | Year-round | Income-based (138% FPL adult expansion) + categorical/disability pathways | Managed care: Physical HealthChoices, Behavioral HealthChoices, Community HealthChoices |
| CHIP | PA DHS / state-regulated insurers | Year-round | Uninsured children/teens above MA thresholds; free or sliding-scale premiums | MCO / insurer networks |
| Medicare | CMS (Federal) | IEP, GEP, Oct 15-Dec 7 (MA/PDP) | Age 65+, qualifying disability, ESRD/ALS | Original Medicare (A/B), Medicare Advantage (C), Medigap, Part D |
| Pennie | PA Health Insurance Exchange Authority | Open Enrollment (Jan 1 start deadline passed Dec 15, 2026; SEP rules apply) | PA residents with qualifying status; APTC/CSR tied to income & rules | Individual ACA marketplace (Bronze, Silver, Gold, Platinum, Catastrophic) |

## 2. Immediate & 2027 Operational Changes

### Medicaid / Medical Assistance (PA DHS)

* **Work & Community Engagement Requirements (H.R. 1):** Rules begin January 1, 2027 for
  non-exempt Medicaid expansion adults (ages 19-64), targeting 80 hours/month of qualifying
  activity or documented exemption. PA DHS has a six-month hold-harmless window before full
  enforcement/denials begin July 1, 2027.
* **Six-Month Renewals:** Expansion adults shift from annual to six-month redetermination cycles
  following their first 2027 renewal (or six months after post-Jan 1, 2027 approval).
* **Shorter Retroactive Coverage:** Effective January 1, 2027, retroactive windows drop from up
  to three months to 1 month for Medicaid expansion adults (19-64) and 2 months for other
  recipients.
* **Verification & Notices:** Keep COMPASS/myCOMPASS PA contact data current; renewal packets
  arrive in pink envelopes, and official DHS outreach uses text (69217), automated calls
  (1-877-839-4782), and mail.

### Pennie Marketplace

* **Subsidy & Cost Shifts:** Expiration of Enhanced Premium Tax Credits and plan/rating changes
  have raised net premiums for many enrollees; mid-year income changes carry higher
  tax-reconciliation repayment exposure.
* **Immigrant Financial-Help Limits:** Starting January 1, 2027, APTC/CSR eligibility for
  lawfully present non-citizens narrows to lawful permanent residents (green card holders),
  Cuban/Haitian entrants, and COFA migrants (following prior MA restrictions effective
  October 1, 2026).
* **Renewal & SEP Discipline:** Passive auto-renewal is phasing out (annual affirmation required
  under H.R. 1 for subsequent coverage years), and the prior monthly <=150% FPL subsidized SEP
  is no longer available under the updated rules.

## 3. Repository & Audit Notes (bilbywilby)

* **Canonical Markdown Target:** `briefings/pa-health-public/2026-12-25.md` with a rolling
  `latest.md` copy (regular file, not a symlink, to satisfy the repo's symlink guard).
* **Data Hygiene:** Statutory citations are separated from mutable annual thresholds and
  effective dates. See the citation ledger below. `MANIFEST.sha256` is regenerated LC_ALL=C
  sorted by the repository's Termux commit gate (`run_termux_gate.sh`).

### Statutory & Regulatory Citation Ledger (stable)

| Citation | Scope |
|---|---|
| 40 P.S. § 991 | Pennsylvania Insurance Department / insurance code authority |
| 45 CFR Part 149 | Federal ACA market rules (QPA, IDR, essential health benefits) |
| PA SB 1071 | Pennsylvania state legislative reference |
| Act 252 | Pennsylvania statutory act reference |
| H.R. 1 / P.L. 119-21 | Federal reconciliation law (Medicaid work requirements, APTC/CSR changes) |

### Mutable Thresholds & Effective Dates (review annually)

| Item | Value / Date | Status |
|---|---|---|
| Medicaid adult expansion income threshold | 138% FPL | Annual FPL update |
| Work/community engagement start | 2027-01-01 | Scheduled |
| Hold-harmless enforcement start | 2027-07-01 | Scheduled |
| Expansion adult retroactive coverage | 1 month (from 2027-01-01) | Scheduled |
| Other recipient retroactive coverage | 2 months (from 2027-01-01) | Scheduled |
| Qualifying activity target | 80 hours/month | H.R. 1 rule |
| Pennie Jan 1 start open-enrollment deadline | 2026-12-15 | Passed |
| MA immigrant restriction effective | 2026-10-01 | Effective |
| Pennie APTC/CSR immigrant narrowing | 2027-01-01 | Scheduled |
| Medicare MA/PDP open enrollment | Oct 15-Dec 7 | Annual |
| Prior monthly <=150% FPL subsidized SEP | Removed | Superseded |

## 4. Repository Layout

```
bilbywilby/bilbywilby-mini-apps/
├── briefings/pa-health-public/
│   ├── 2026-12-25.md
│   └── latest.md
└── MANIFEST.sha256
```
