Keystone Health Baseline — v1.0 to v1.1 Changelog Audit
====================================================================

| Category | Section (v1.0 → v1.1) | v1.0 Baseline | v1.1 Update | Rationale / Primary Authority |
|---|---|---|---|---|
| Statutory | S1.2 → §1.2 (PA SOL) | Cited 42 Pa.C.S. § 5502 for 4-year civil actions | Updated to 42 Pa.C.S. § 5525(a) (retaining § 5502 for computation rules) | § 5525(a) governs the four-year limitation for contract actions |
| Statutory | S1.2 → §1.2 (PA FCEUA) | Cited 73 P.S. § 200-1 et seq. | Updated to 73 P.S. § 2270.1 et seq. | Corrects statutory citation for PA Fair Credit Extension Uniformity Act |
| Statutory | S1.2 → §1.2 (No Surprises Act) | Listed "148, 149, 154, 180 Bypass Fact Sheet" | Replaced with 45 CFR Part 149 and CMS NSA portal link | Anchors emergency/OON cost-sharing rules directly in federal regulations |
| Statutory | S1.2 → §1.2 (IRC § 501(r)) | Bare Internal Revenue Code § 501(r) text | Linked 26 U.S.C. § 501(r) and IRS § 501(r) guidance page | Ties ECA safeguards directly to the codified statute |
| Formula | S1.5 / B3 → §8.1 (Text Norm.) | " ".join(text.casefold().text.split()) | Corrected to " ".join(v.casefold().split()) | Removes invalid .text attribute call in Python derivation |
| Formula | B1 → §8.2 (Manifest Line Size) | Leading spaces   {digest}  {path}\n; size 68 + \Vert{}p_i\Vert{} | Standard {digest}  {path}\n; size 67 + \Vert{}p_i\Vert{} | Matches GNU sha256sum output (64 hex + 2 spaces + path + newline) |
| Terminology | B3 → §8.1 (Absent Set) | Described as frobenius set | Corrected to frozenset | Fixes mathematical/Python terminology typo for immutable set |
| Structure | S7 → §7.1–§7.2 | Subsections mislabeled S6.1 / S6.2 under S7 | Renumbered to 7.1 and 7.2 | Restores sequential section numbering |
| APA / Refs | S9 → References | Placeholder/draft URLs (e.g., [github.com/keystone/health/](https://github.com/keystone/health/)..., broken wusls PA link, non-alphabetical order) | Replaced with 12 verified, alphabetized APA 7th-ed. entries (RFC 2104, FIPS 180-180-4, U.S. Code, eCFR, PA Statutes, CMS, IRS, PA DHS) | Removes dead/internal links and enforces APA alphabetical ordering and in-line citation parity |

====================================================================
v1.0 → v1.1 Changelog Table — Complete Audit Record
====================================================================
