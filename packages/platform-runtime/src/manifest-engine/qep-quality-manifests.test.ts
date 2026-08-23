import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { parseCapabilityManifestYaml } from "./validate";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../../..");

const manifests = [
  "services/qep/services/qep-quality-execution/service.yaml",
  "services/qep/services/qep-execution/service.yaml",
  "services/qep/services/qep-evidence/service.yaml",
  "services/qep/services/qep-application/service.yaml",
  "services/apzpen/service.yaml",
  "modules/apzpen/module.yaml",
  "integrations/playwright/integration.yaml",
  "integrations/newman/integration.yaml",
  "integrations/axe/integration.yaml",
  "integrations/k6/integration.yaml",
  "integrations/apzpen-execution/integration.yaml",
  "integrations/github-actions/integration.yaml",
  "integrations/gitlab-ci/integration.yaml",
] as const;

describe("Manifest Engine — QEP / APZPEN / QXT production manifests", () => {
  it.each(manifests)("validates %s", (relativePath) => {
    const yaml = readFileSync(path.join(repoRoot, relativePath), "utf8");
    const result = parseCapabilityManifestYaml(yaml);
    expect(result.success, `${relativePath} should validate`).toBe(true);
  });
});
