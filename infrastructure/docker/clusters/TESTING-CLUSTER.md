# Quality tools cluster (APZQEP)

Isolated from the APZHUB portal and from the security / pen-test cluster.

**Host workspace:** `~/apztools/quality` → `/work` (alias: `~/apztools/testing`)

**Policy:** Community Edition / open-source / free only.

## Services (inventory)

Sell by **component profile**. Bundle aliases `runners` / `selenium` / `reporting` remain for existing hosts.

| Service                | Component profile | Bundle alias | Role                                     | Artefacts                |
| ---------------------- | ----------------- | ------------ | ---------------------------------------- | ------------------------ |
| `playwright-runner`    | `qep-e2e`         | `runners`    | Browser E2E                              | `quality/out/playwright` |
| `cypress-runner`       | `qep-e2e`         | `runners`    | E2E                                      | `quality/out/cypress`    |
| `selenium-hub` + nodes | `qep-e2e`         | `selenium`   | Classic WebDriver                        | —                        |
| `vitest-runner`        | `qep-unit`        | `runners`    | Unit / component                         | `quality/out/vitest`     |
| `axe-runner`           | `qep-a11y`        | `runners`    | Accessibility (Node host)                | `quality/out/axe`        |
| `pa11y-runner`         | `qep-a11y`        | `runners`    | CLI a11y                                 | `quality/out/pa11y`      |
| `lighthouse-runner`    | `qep-a11y`        | `runners`    | Web performance / a11y audits            | `quality/out/lighthouse` |
| `k6-runner`            | `qep-perf`        | `runners`    | Performance / load                       | `quality/out/k6`         |
| `jmeter-runner`        | `qep-perf`        | `runners`    | Apache JMeter load                       | `quality/out/jmeter`     |
| `newman-runner`        | `qep-api`         | `runners`    | Postman collections (Newman)             | `quality/out/newman`     |
| `allure-runner`        | `qep-reporting`   | `reporting`  | Allure report service (`127.0.0.1:5050`) | `quality/out/allure`     |
| `sonar-runner`         | `qep-codequality` | `sonar`      | SonarQube **Community Build** (heavy)    | `quality/out/sonar`      |

## Bring up

```bash
export APZTOOLS_ROOT=/home/ubuntu/apztools
cd infrastructure/docker/clusters

# One sold slice (preferred)
./up-component.sh qep-e2e

# Full quality bundle (compat with existing hosts)
docker compose -f docker-compose.testing-cluster.yml -p apzqep-testing \
  --profile runners --profile selenium --profile reporting up -d

# Optional heavy CE
# ./up-component.sh qep-codequality
```

```bash
docker exec apzqep-testing-playwright-runner-1 npx playwright --version
docker exec apzqep-testing-vitest-runner-1 node -v
docker exec apzqep-testing-k6-runner-1 k6 version
docker exec apzqep-testing-newman-runner-1 newman --version
docker exec apzqep-testing-jmeter-runner-1 jmeter -v | head -5
```

## Dispatch

- Flag: `APZHUB_VERIFICATION_DISPATCH=true` (F10)
- Runner POSTs to `/api/v1/qep/automation/executions` with `target.metadata.changeEventId`

## Network rules

- No inbound from internet except CI orchestrator
- Do **not** share Docker network with security cluster
- Prefer binding report UIs to `127.0.0.1` only
