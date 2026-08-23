# APZ tools host layout

> **Status:** Canonical · 2026-08-21  
> **Host root:** `/home/ubuntu/apztools` (`APZTOOLS_ROOT`)  
> **Policy:** CE / OSS / free tools only  
> **Component slices:** [APZTOOLS-COMPONENT-SLICES.md](./APZTOOLS-COMPONENT-SLICES.md)

Tools do **not** run inside Next.js. They run in Docker clusters (or LTS engines) and write artefacts under pillar directories. Start runners **per sold component** unless the tool is shared (PDF/Typst).

| Directory        | Pillar | Cluster / engines                          | Components (compose profiles)                                                                                        |
| ---------------- | ------ | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| **`quality/`**   | APZQEP | `apzqep-testing`                           | `qep-e2e` · `qep-unit` · `qep-a11y` · `qep-perf` · `qep-api` · `qep-reporting` · optional `qep-codequality`          |
| **`security/`**  | APZPEN | `apzqep-pentest` + `apzqep-greenbone`      | `pen-dast` · `pen-sast` · `pen-sca` · `pen-secrets` · `pen-network` · `pen-iac` · optional api/cloud/k8s/mobile · VA |
| **`workbench/`** | APZPRD | LTS engines (`plane-lts`, `zammad-lts`, …) | Job I/O only — not quality/security runners                                                                          |
| **`shared/`**    | all    | ro mount `/shared`                         | **`shared/pdf`** (Typst) · `shared/repos` (fixtures)                                                                 |

Compatibility aliases: `pentest` → `security`, `testing` → `quality`.

See also: [PENTEST-CLUSTER.md](../../infrastructure/docker/clusters/PENTEST-CLUSTER.md) · [TESTING-CLUSTER.md](../../infrastructure/docker/clusters/TESTING-CLUSTER.md) · host `~/apztools/README.md`.
