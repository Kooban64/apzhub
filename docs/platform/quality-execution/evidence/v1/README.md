# v1 live evidence

**Certification record** for APZ Quality Execution Toolchain v1 — **CLOSED · ACCEPTED · FROZEN**. See [V1 CLOSURE](../APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-CLOSURE.md).

Captured 2026-08-21 against `https://example.com` using host runners:

- `apzqep-testing-playwright-runner-1` (Playwright `mcr.microsoft.com/playwright:v1.62.1-jammy`, axe-core 4.10.3)
- `apzqep-testing-newman-runner-1` (`postman/newman:6-alpine`)
- `apzqep-testing-k6-runner-1` (`grafana/k6:2.1.0`)
- `apzqep-testing-vitest-runner-1`
- `apzqep-pentest-zap-runner-1` (live DAST dispatch ~42s)

Chromium is not launched in the Next.js/Playwright automation provider. Browser work runs via `docker compose exec playwright-runner`.
