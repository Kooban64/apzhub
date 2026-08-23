# APZQEP operational validation — tester accounts

> **Status:** Operational learning · 2026-08-21  
> **Not a new programme.** These accounts exist so QA can run the Operational Validation Guide without waiting for identity setup.

**Tester pack (start here):** [APZQEP-OPERATIONAL-VALIDATION-GUIDE.md](./APZQEP-OPERATIONAL-VALIDATION-GUIDE.md)  
**Feedback form:** [APZQEP-OPERATIONAL-VALIDATION-FEEDBACK-TEMPLATE.md](./APZQEP-OPERATIONAL-VALIDATION-FEEDBACK-TEMPLATE.md)

Sign in from the public landing page: **Sign in**. Local default: `http://127.0.0.1:3300`.

Shared password for all tester personas:

```text
DemoPassword123!
```

| Role              | Email                          | What they do                                      |
| ----------------- | ------------------------------ | ------------------------------------------------- |
| **QA Tester**     | `qa.tester@demo-org.local`     | Primary operator for Scenario A and Scenario B    |
| **QA Lead**       | `qa.lead@demo-org.local`       | Quality certifier (`quality_certifier`)           |
| **Release Owner** | `release.owner@demo-org.local` | Certification co-approver (`quality_co_approver`) |

Also available if needed:

| Role                         | Email                   |
| ---------------------------- | ----------------------- |
| Org Member (same QEP grants) | `member@demo-org.local` |
| Org Admin                    | `admin@demo-org.local`  |

These are demo/dev personas (`ALLOW_DEMO_PERSONAS`). They are seeded on first login or by the Playwright spec.

Browser proof:

```bash
pnpm exec playwright test --config testing/playwright/playwright.config.ts \
  testing/playwright/e2e/apzqep-operational-validation.spec.ts
```
