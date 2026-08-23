# APZ Quality Execution Toolchain — accepted engineering debt

> **Status:** Recorded 2026-08-21 · **not** a v1 certification gap · **do not reopen QXT-001–026** solely for these items  
> **Authority:** [V1 closure](./APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-CLOSURE.md)  
> **Certification remains:** [V1 report](./APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-REPORT.md)

These items were accepted by Owner at freeze. They do not invalidate the architecture or the live execution proof.

---

## 1. Newman image pinning

**Current:** `postman/newman:6-alpine`  
**Classification:** ENGINEERING DEBT  
**Why it is debt:** floating minor/patch content weakens exact historical reproducibility.  
**Future correction:** move to an exact tested image/version or immutable digest.  
**Must not:** fabricate a pin; mass-upgrade the host estate; reopen v1 solely for this.

## 2. APZPEN engine version provenance

**Current:** `version_unknown` where the existing PEN dispatcher does not expose the actual scanner version.  
**Classification:** ENGINEERING DEBT / PROVENANCE ENHANCEMENT  
**Future correction:** have the PEN execution path return actual engine/version metadata where technically available.  
**Must not:** fabricate versions; reopen v1 solely for this.

---

Neither item is a missing v1 provider, a missing SoR, or a reason to start a new programme.
