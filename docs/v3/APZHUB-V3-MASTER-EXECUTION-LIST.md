# APZHUB V3 — Master Execution List

| Field     | Value                                                                                                                        |
| --------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Status    | **IN FORCE**                                                                                                                 |
| Date      | 2026-08-22                                                                                                                   |
| Authority | [APZHUB-V3-COMMERCIAL-EXPERIENCE-IMPLEMENTATION-AUTHORITY.md](./APZHUB-V3-COMMERCIAL-EXPERIENCE-IMPLEMENTATION-AUTHORITY.md) |

Historical surface records are retained. Execution is now **wave-based**.

---

## Historical surface records (do not delete)

| Surface              | Route              | Status                                                           |
| -------------------- | ------------------ | ---------------------------------------------------------------- |
| 01 APZHUB Landing    | `/`                | **IMPLEMENTED · ACCEPTED · FROZEN**                              |
| 02 Product Discovery | `/products`        | **IMPLEMENTED · ACCEPTED · FROZEN**                              |
| 03 APZQEP Pillar     | `/products/apzqep` | Recon complete 2026-08-22; **implemented in Wave 1** (see below) |
| 04–16                | —                  | Folded into waves; not independent design programmes             |

Visual family board = **direction only**, not implementation status.

---

## Programme waves

| Wave  | Name                                                                                           | Status                                                                                                                                                                                                                                                                                                                                                      |
| ----- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | Public commercial — APZPRD, APZQEP, APZPEN, Marketplace/Pricing, Configuration                 | **ACCEPTED · CLOSED · FROZEN** — [report](./APZHUB-V3-WAVE-01-IMPLEMENTATION-REPORT.md)                                                                                                                                                                                                                                                                     |
| **2** | Customer acquisition — Account/Organisation, checkout, success                                 | **ACCEPTED · CLOSED · FROZEN** — [report](./APZHUB-V3-WAVE-02-IMPLEMENTATION-REPORT.md)                                                                                                                                                                                                                                                                     |
| **3** | Authentication family + BetterAuth production cutover gate (C8)                                | **CLOSED · ACCEPTED · FROZEN** — [report](./APZHUB-V3-WAVE-03-IMPLEMENTATION-REPORT.md). Production BetterAuth cutover is correctly deferred (staging runtime).                                                                                                                                                                                             |
| **4** | Authenticated APZHUB experience — Hub Home, Product Access SoR, navigation, Organisation Admin | **REFINEMENT IMPLEMENTED · AWAITING OWNER VISUAL REVIEW** — [report](./APZHUB-V3-WAVE-04-IMPLEMENTATION-REPORT.md). Inventory: [authenticated-shell refinement](./APZHUB-V3-WAVE-04-AUTHENTICATED-SHELL-REFINEMENT.md).                                                                                                                                     |
| **5** | _(not started)_                                                                                | **NOT STARTED** — do not begin. APZQEP UX is a **separate product design programme**, not Wave 5. Reconciliation: [APZQEP-PRODUCT-UX-RECONCILIATION.md](./APZQEP-PRODUCT-UX-RECONCILIATION.md) **ACCEPTED · IA LOCKED**. Overview visual: [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) — **AWAITING OWNER REVIEW**. **DO NOT IMPLEMENT**. |

Do not begin the next wave automatically. **STOP FOR OWNER REVIEW** at the end of each wave.

Waves 1–3 are **CLOSED · ACCEPTED · FROZEN**. Wave 4 is **REFINEMENT IMPLEMENTED · AWAITING OWNER VISUAL REVIEW**. **Do not start Wave 5.** Do not start Product UX programmes.
