# APZ tools — component slices

> **Status:** Canonical · 2026-08-21  
> **Host root:** `/home/ubuntu/apztools` (`APZTOOLS_ROOT`)  
> **Complements:** [APZTOOLS-HOST-LAYOUT.md](./APZTOOLS-HOST-LAYOUT.md) · [APZOR Commercial Pillars](../strategy/APZOR-COMMERCIAL-PILLARS.md)

Tools run **outside** APZHUB (Next.js). Customers buy **pillars**, then **components** inside a pillar. Runners are started per component unless the tool is **shared**.

## Shared (not a sellable product tool)

| Tool                    | Host path                     | Used by                                                         | Why shared                                           |
| ----------------------- | ----------------------------- | --------------------------------------------------------------- | ---------------------------------------------------- |
| **Typst PDF**           | `~/apztools/shared/pdf/typst` | APZQEP report packs, APZPEN assurance PDFs, later LAW/documents | Formatting only — not quality or security capability |
| Fixtures / cloned repos | `~/apztools/shared/repos`     | any authorised runner (`/shared` ro)                            | Job input, never secrets                             |

Do **not** put Playwright, ZAP, Plane, or Greenbone under `shared/`.

Typst resolution order: `APZHUB_TYPST_BIN` → `shared/pdf/typst` → repo `tooling/bin/typst`.

## APZQEP — `~/apztools/quality` · compose `apzqep-testing`

Bring up **one sold slice**:

```bash
export APZTOOLS_ROOT=/home/ubuntu/apztools
cd infrastructure/docker/clusters
docker compose -f docker-compose.testing-cluster.yml -p apzqep-testing --profile qep-e2e up -d
```

| Component               | Compose profile   | Runners                                  | Artefacts                                | QEP app access today                                                                                                                   |
| ----------------------- | ----------------- | ---------------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Automated E2E           | `qep-e2e`         | Playwright, Cypress, Selenium hub+chrome | `quality/out/playwright`, `cypress`      | Playwright: container **ready**; live execute still imports Playwright **in-process** if installed. Cypress/Selenium: **ingest only**. |
| Unit / component        | `qep-unit`        | Vitest (Node host)                       | `quality/out/vitest`                     | **Ingest** of Vitest JSON. Runner does not execute customer tests from the UI.                                                         |
| UI/UX a11y              | `qep-a11y`        | axe, Pa11y, Lighthouse                   | `quality/out/axe`, `pa11y`, `lighthouse` | axe **ingest**; Pa11y/Lighthouse cluster-ready, ingest path.                                                                           |
| Performance             | `qep-perf`        | k6, JMeter                               | `quality/out/k6`, `jmeter`               | k6 **ingest**; JMeter cluster-ready.                                                                                                   |
| API collections         | `qep-api`         | Newman                                   | `quality/out/newman`                     | Cluster-ready; REST ingest provider exists.                                                                                            |
| Test reporting          | `qep-reporting`   | Allure (`127.0.0.1:5050`)                | `quality/out/allure`                     | Allure summary **ingest**.                                                                                                             |
| Code quality (optional) | `qep-codequality` | SonarQube Community                      | `quality/out/sonar`                      | Optional heavy; SARIF ingest via `codequality` provider. **Off by default.**                                                           |

Compat bundle: `--profile runners --profile selenium --profile reporting` still starts the non-Sonar set (current host).

QEP automation providers that only **ingest** (Vitest, axe, k6, JUnit, Allure, Cypress, Selenium, REST) never call PEN scanners. Security SARIF ingest in QEP is a **bridge** of artefacts — live ZAP/Trivy stay on APZPEN runners.

## APZPEN — `~/apztools/security` · compose `apzqep-pentest`

```bash
docker compose -f docker-compose.pentest-cluster.yml -p apzqep-pentest --profile pen-dast up -d
```

| Component      | Compose profile                | Runners                 | Artefacts                             | PEN app access today                                      |
| -------------- | ------------------------------ | ----------------------- | ------------------------------------- | --------------------------------------------------------- |
| DAST           | `pen-dast`                     | ZAP, Nuclei             | `security/out/zap`, `nuclei`          | **Live docker dispatch** (scope/RoE gated)                |
| SAST           | `pen-sast`                     | Semgrep                 | `security/out/semgrep`                | **Live dispatch**                                         |
| SCA / SBOM     | `pen-sca`                      | Trivy, Syft, Grype, OSV | `security/out/{trivy,syft,grype,osv}` | **Live dispatch** (Trivy default; others catalogue-ready) |
| Secrets        | `pen-secrets`                  | Gitleaks                | `security/out/gitleaks`               | Catalogue + dispatch                                      |
| Network / TLS  | `pen-network`                  | Nmap, testssl           | `security/out/nmap`, `testssl`        | Catalogue + dispatch                                      |
| IaC            | `pen-iac`                      | Checkov                 | `security/out/checkov`                | Catalogue + dispatch                                      |
| API fuzz       | `pen-api`                      | Schemathesis            | `security/out/schemathesis`           | Optional profile                                          |
| Cloud posture  | `pen-cloud`                    | Prowler                 | `security/out/prowler`                | Optional profile                                          |
| Kubernetes CIS | `pen-k8s`                      | kube-bench              | `security/out/kubebench`              | Optional profile                                          |
| Mobile         | `pen-mobile`                   | MobSF                   | `security/out/mobsf`                  | Optional; UI `127.0.0.1:8000`                             |
| Network VA     | _(project `apzqep-greenbone`)_ | Greenbone CE            | `security/out/greenbone`              | Artefact ingest; GMP not required                         |
| Specialist     | `kali`                         | Kali job image          | job scripts only                      | **Not** a product UI                                      |

Compat bundle: `--profile runners` = DAST+SAST+SCA+secrets+network+IaC.

## APZPRD — engines, not quality/security runners

Productivity modules use **LTS engine compose** (`infrastructure/docker/engines/*-lts`), not `apzqep-testing` / `apzqep-pentest`.

| Component | Engine compose         | Job scratch                     |
| --------- | ---------------------- | ------------------------------- |
| Projects  | `apzhub-plane-lts`     | `~/apztools/workbench/plane`    |
| Support   | `apzhub-zammad-lts`    | `~/apztools/workbench/zammad`   |
| Time      | `apzhub-kimai-lts`     | `~/apztools/workbench/kimai`    |
| Analytics | `apzhub-metabase-lts`  | `~/apztools/workbench/metabase` |
| Workflow  | `apzhub-n8n-lts`       | `~/apztools/workbench/n8n`      |
| Documents | `apzhub-paperless-lts` | (engine volumes)                |

`~/apztools/workbench` is job I/O only. Do not copy Playwright or ZAP here.

## Operator scripts

| Script                                                      | Purpose                                      |
| ----------------------------------------------------------- | -------------------------------------------- |
| `infrastructure/docker/clusters/up-component.sh <profile>`  | Start one slice (e.g. `qep-e2e`, `pen-dast`) |
| `infrastructure/docker/clusters/probe-component-runners.sh` | Exec each running runner’s tool binary       |

## Rules

1. One commercial pillar per host tree (`quality` / `security` / `workbench`).
2. Start runners **per component profile** for a sold slice; use bundle profiles only on full-pillar hosts.
3. Shared = PDF/Typst + read-only fixtures.
4. APZHUB dispatches or ingests — never auto-certifies.
5. Do not run these tools inside the Next.js process. Playwright live-in-process is a known defect vs this rule.
