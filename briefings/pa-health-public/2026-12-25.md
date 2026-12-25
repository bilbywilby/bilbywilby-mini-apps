# Pennsylvania Public Health Insurance Briefing

As of December 25, 2026 (compiled for the bilbywilby daily GitHub briefing)

Pennsylvania's public and publicly subsidized health insurance landscape is entering a major
transition on January 1, 2027, driven by federal H.R. 1 / P.L. 119-21 rules [1][2], the expiration
of enhanced ACA premium tax credits [13][16], and Pennsylvania Department of Human Services (DHS)
operational changes [3][4].

All factual claims below are footnoted to primary government or quasi-governmental sources
(PA DHS, Pennie / Pennsylvania Health Insurance Exchange Authority, CMS, Medicare.gov,
Congress.gov / GovInfo), verified on 2026-12-25. See **Sources** below.

## 1. Program Architecture & Eligibility Matrix

| Program | Administering Body | Enrollment Window | Core Eligibility & Structure | Delivery / Network Model |
|---|---|---|---|---|
| Medicaid / Medical Assistance (MA) | PA DHS (dhs.pa.gov/COMPASS) [3] | Year-round [3] | Income-based (138% FPL adult expansion) + categorical/disability pathways [18][19] | Managed care: Physical HealthChoices, Behavioral HealthChoices, Community HealthChoices [18] |
| CHIP | PA DHS / state-regulated insurers [8] | Year-round [8] | Uninsured children/teens above MA thresholds; free or sliding-scale premiums [8] | MCO / insurer networks [8] |
| Medicare | CMS (Federal) [20] | IEP, GEP, Oct 15-Dec 7 (MA/PDP) [20] | Age 65+, qualifying disability, ESRD/ALS [20] | Original Medicare (A/B), Medicare Advantage (C), Medigap, Part D [20] |
| Pennie | PA Health Insurance Exchange Authority [13] | Open Enrollment Nov 1, 2026-Jan 15, 2027; Dec 22, 2026 extended cutoff for Jan 1 start [14][15][17] | PA residents with qualifying status; APTC/CSR tied to income & rules [12][16] | Individual ACA marketplace (Bronze, Silver, Gold, Platinum, Catastrophic) [16] |

## 2. Immediate & 2027 Operational Changes

### Medicaid / Medical Assistance (PA DHS)

* **Work & Community Engagement Requirements (H.R. 1, § 71119):** Rules begin January 1, 2027
  for non-exempt Medicaid expansion adults (ages 19-64), targeting 80 hours/month of qualifying
  activity (work, volunteer/community service, work training, or at least half-time schooling) or
  documented exemption [1][2][3]. PA DHS opted into the six-month federal "hold harmless" period:
  no denial or disenrollment solely for failing work requirements through June 30, 2027, with
  full enforcement beginning July 1, 2027 [3][4][5]. Screening questionnaires are still required
  before July 1 [4][5].
* **Six-Month Renewals (H.R. 1, § 71107):** Expansion adults shift from annual to six-month
  redetermination cycles starting after their first 2027 application or renewal, or six months
  after a post-Jan 1, 2027 approval [3][6][11]. This change is not delayed by the hold harmless
  option [4].
* **Shorter Retroactive Coverage (H.R. 1, § 71112):** Effective January 1, 2027, retroactive
  windows drop from up to three months to 1 month for Medicaid expansion adults (19-64,
  non-disabled) and 2 months for all other federally funded Medicaid recipients [3][7][10][11].
  State-funded MA categories retain three months [10].
* **Noncitizen Eligibility (Effective October 1, 2026):** Federally funded MA/CHIP for
  lawfully present non-pregnant adults narrows to lawful permanent residents, Cuban/Haitian
  entrants, and COFA migrants (with protected categories for lawfully present children and
  pregnant/postpartum people) [8][9].
* **Verification & Notices:** Keep COMPASS/myCOMPASS PA and USPS contact data current; renewal
  packets arrive in large pink envelopes, and official DHS outreach uses text (69217), automated
  calls (1-877-839-4782), and mail [3][5][6]. DHS never requests personal information by text [5].

### Pennie Marketplace

* **Subsidy & Cost Shifts:** Enhanced premium tax credits expired December 31, 2025, raising net
  premiums for many enrollees; original ACA premium tax credits remain available [12][13][16].
  Mid-year income changes carry higher tax-reconciliation repayment exposure [16].
* **Immigrant Financial-Help Limits:** Starting January 1, 2027, APTC/CSR eligibility for
  lawfully present non-citizens narrows to lawful permanent residents (green card holders),
  Cuban/Haitian entrants, and COFA migrants (following prior MA restrictions effective
  October 1, 2026) [9][12][13][15].
* **Renewal & SEP Discipline:** Passive auto-renewal with APTC is being replaced by annual
  affirmative re-verification beginning August 1, 2027 (for subsequent coverage years), and the
  prior monthly <=150% FPL income-based subsidized SEP is effectively ended after 2026 because
  H.R. 1 removes APTC eligibility for income-based SEPs [15][16].

## 3. Repository & Audit Notes (bilbywilby)

* **Canonical Markdown Target:** `briefings/pa-health-public/2026-12-25.md` with a rolling
  `latest.md` copy (regular file, not a symlink, to satisfy the repo's symlink guard).
* **Data Hygiene:** Statutory citations are separated from mutable annual thresholds and
  effective dates (see ledgers below). `MANIFEST.sha256` is regenerated LC_ALL=C sorted by the
  repository's Termux commit gate (`run_termux_gate.sh`).
* **Sourcing Policy:** Primary government sources only for operational claims; every numbered
  footnote resolves to a verified URL in the Sources ledger with a retrieval date of
  2026-12-25. Secondary analysis is excluded.

### Statutory & Regulatory Citation Ledger (stable)

| Citation | Scope | Source |
|---|---|---|
| H.R. 1 / P.L. 119-21 (enacted July 4, 2025) | Federal reconciliation law: Medicaid work requirements (§ 71119), semiannual renewals (§ 71107), retroactive coverage (§ 71112), noncitizen eligibility (§ 71109), APTC/CSR changes | [1][2][11] |
| 40 P.S. § 991 | Pennsylvania Insurance Department / insurance code authority | [16] |
| 45 CFR Part 149 | Federal ACA market rules (QPA, IDR, essential health benefits) | [12] |
| PA SB 1071 | Pennsylvania state legislative reference | [16] |
| Act 252 | Pennsylvania statutory act reference | [3] |

### Mutable Thresholds & Effective Dates (review annually)

| Item | Value / Date | Status | Source |
|---|---|---|---|
| Medicaid adult expansion income threshold | 138% FPL (annual dollar limits update yearly) | Annual FPL update | [18][19] |
| Work/community engagement start | 2027-01-01 | Scheduled | [1][3][4] |
| Hold-harmless enforcement start | 2027-07-01 (hold harmless ends 2027-06-30) | Scheduled | [3][4][5] |
| Expansion adult retroactive coverage | 1 month (from 2027-01-01) | Scheduled | [3][10][11] |
| Other federally funded MA retroactive coverage | 2 months (from 2027-01-01) | Scheduled | [3][10][11] |
| State-funded MA retroactive coverage | 3 months (unchanged) | Current | [10] |
| Qualifying activity target | 80 hours/month | H.R. 1 rule | [1][3] |
| Pennie OEP 2027 window | 2026-11-01 to 2027-01-15 | Scheduled | [14][17] |
| Pennie Jan 1 start deadline (extended) | 2026-12-22 (originally 2026-12-15) | Passed | [13][14] |
| MA noncitizen restriction effective | 2026-10-01 | Effective | [8][9] |
| Pennie APTC/CSR immigrant narrowing | 2027-01-01 | Scheduled | [12][13][15] |
| Pennie annual affirmative re-verification | 2027-08-01 (for subsequent coverage years) | Scheduled | [15][16] |
| Medicare MA/PDP open enrollment | Oct 15-Dec 7 (2026 window for 2027) | Annual | [20] |
| Prior monthly <=150% FPL subsidized SEP | Removed after 2026 | Superseded | [15][16] |

## 4. Sources (verified 2026-12-25)

| # | Title | Publisher | URL |
|---|---|---|---|
| [1] | Public Law 119-21 (H.R. 1), July 4, 2025 | Congress.gov / GovInfo | https://www.govinfo.gov/link/plaw/119/public/21 |
| [2] | Community Engagement Requirement for Certain Individuals (CMS-2454-IFC) Overview Slide Deck (§ 71119 of P.L. 119-21) | CMS | https://medicaid.gov/medicaid/downloads/ce-requirement-ifc-deck.pdf |
| [3] | Changes Coming to Medicaid in Pennsylvania (six-month renewals, work requirements, retroactive coverage, Dec 2026 update) | PA DHS | https://www.pa.gov/agencies/dhs/resources/medicaid/medicaid-changes |
| [4] | Medicaid Toolkit — Work Requirements and Six-Month Renewals (Dec 2026 update) | PA DHS | https://www.pa.gov/agencies/dhs/resources/medicaid/medicaid-toolkit |
| [5] | Helping Pennsylvanians Prepare for Major Federal Changes Coming to Medicaid (text 69217, calls 877-839-4782) | PA DHS | https://www.pa.gov/agencies/dhs/newsroom/helping-pennsylvanians-prepare-for-major-federal-changes-to-medi |
| [6] | FAQ: Medicaid Changes | PA DHS | https://www.pa.gov/agencies/dhs/resources/medicaid/faq-medicaid-changes |
| [7] | Federal Cuts — Changes to Medicaid | PA DHS | https://www.pa.gov/agencies/dhs/resources/federal-cuts |
| [8] | Noncitizen Eligibility — Medicaid and CHIP changes effective October 1, 2026 | PA DHS | https://www.pa.gov/agencies/dhs/resources/snap/noncitizen-eligibility |
| [9] | Operations Memorandum #26-09-01: Changes for Noncitizen Federally Funded MA Eligibility under H.R. 1 (Sept 14, 2026) | PA DHS | https://www.pa.gov/content/dam/copapwp-pagov/en/dhs/documents/docs/publications/oim-pcs-and-ops-memos/ops-26-09-01-changes-for-noncitizen-federally-funded-ma-eligibility-hr1.pdf |
| [10] | Medical Assistance Bulletin 99-26-08: Retroactive Eligibility Periods (Oct 1, 2026) | PA DHS | https://www.pa.gov/content/dam/copapwp-pagov/en/dhs/documents/docs/publications/documents/forms-and-pubs-omap/mab2026100101.pdf |
| [11] | H.R. 1 Implementation Overview & Update Slides (March 5, 2026; §§ 71107/71112) | PA DHS | https://www.pa.gov/content/dam/copapwp-pagov/en/dhs/documents/about/dhs-information/documents/informationforadvocatesandstakeholders/maac/3-5-dhs-hr1-update-slides.pdf |
| [12] | What's New — Changes for Pennie Enrollees (non-citizen financial savings eligibility) | Pennie | https://pennie.com/whatsnew |
| [13] | Pennie's 2027 Open Enrollment Period Deadline is Approaching — December 15th is the Final Day to Enroll in Coverage Starting New Year's Day | PHIEA | https://agency.pennie.com/pennies-2027-open-enrollment-period-deadline-is-approaching-december-15th-is-the-final-day-to-enroll-in-a-high-quality-health-plan-starting-new-years-day |
| [14] | Pennie's Open Enrollment Deadline has been Extended for 2027 Coverage until December 22 | PHIEA | https://agency.pennie.com/pennies-open-enrollment-deadline-has-been-extended-for-2027-coverage-until-december-22 |
| [15] | April 2026 Pennie Advisory Council Meeting Final Deck (federal eligibility changes, pre-renewal verification Aug 1, 2027) | PHIEA | https://agency.pennie.com/wp-content/uploads/2026/04/April-2026-Pennie-Advisory-Council-Meeting-Final-Deck.pdf |
| [16] | August 2025 Pennie Board of Directors Meeting Deck (enhanced PTC expiration, 150% FPL SEP, pre-enrollment affirmation) | PHIEA | https://agency.pennie.com/wp-content/uploads/2025/08/August-2025-Pennie-Board-of-Directors-Meeting-Deck.pdf |
| [17] | Pennie Open Enrollment: What's Changing for 2027 Coverage (Nov 1, 2026-Jan 15, 2027 OEP) | Pennsylvania Health Law Project | https://www.phlp.org/en/news/pennie-open-enrollment-what-s-changing-for-2027-coverage |
| [18] | HealthChoices / Medicaid Income Requirements (138% FPL; Physical/Behavioral/Community HealthChoices) | PA DHS | https://www.healthchoices.pa.gov |
| [19] | Medicaid Expansion Report Updates (138% FPL MAGI threshold) | PA DHS | https://www.pa.gov/content/dam/copapwp-pagov/en/dhs/documents/services/assistance/documents/Medicaid%20Expansion%20Report%20Updates.pdf |
| [20] | Joining a Health or Drug Plan (IEP, GEP, Oct 15-Dec 7 Open Enrollment) | Medicare.gov / CMS | https://medicare.gov/joining-a-health-or-drug-plan |

## 5. Repository Layout

```
bilbywilby/bilbywilby-mini-apps/
├── briefings/pa-health-public/
│   ├── 2026-12-25.md
│   └── latest.md
└── MANIFEST.sha256
```
