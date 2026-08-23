/**
 * APZQEP quality runners — catalogue by sellable component.
 * Tools run in `apzqep-testing` (outside Next.js). The app dispatches or ingests;
 * it does not embed scanner/browser engines in the web process.
 */

export type QepToolComponent =
  "e2e" | "unit" | "a11y" | "perf" | "api" | "reporting" | "codequality";

export type QualityRunnerIntegration =
  /** Container is up; QEP starts a live run via docker (not implemented for most). */
  | "cluster_live"
  /** Container is up; QEP only ingests artefacts written by the runner / CI. */
  | "cluster_ingest"
  /** Optional heavy profile — not part of default QEP starter. */
  | "optional";

export type QualityRunner = {
  readonly id: string;
  readonly name: string;
  readonly component: QepToolComponent;
  /** Compose profile to start this slice only. */
  readonly composeProfile: string;
  readonly containerName: string;
  readonly artefactDir: string;
  readonly integration: QualityRunnerIntegration;
  readonly probe: readonly string[];
};

export const QEP_QUALITY_RUNNERS: readonly QualityRunner[] = [
  {
    id: "playwright",
    name: "Playwright",
    component: "e2e",
    composeProfile: "qep-e2e",
    containerName: "apzqep-testing-playwright-runner-1",
    artefactDir: "quality/out/playwright",
    integration: "cluster_live",
    probe: ["npx", "playwright", "--version"],
  },
  {
    id: "cypress",
    name: "Cypress",
    component: "e2e",
    composeProfile: "qep-e2e",
    containerName: "apzqep-testing-cypress-runner-1",
    artefactDir: "quality/out/cypress",
    integration: "cluster_ingest",
    probe: ["cypress", "version"],
  },
  {
    id: "selenium",
    name: "Selenium",
    component: "e2e",
    composeProfile: "qep-e2e",
    containerName: "apzqep-testing-selenium-hub-1",
    artefactDir: "quality/out/playwright",
    integration: "cluster_ingest",
    probe: ["true"],
  },
  {
    id: "vitest",
    name: "Vitest",
    component: "unit",
    composeProfile: "qep-unit",
    containerName: "apzqep-testing-vitest-runner-1",
    artefactDir: "quality/out/vitest",
    integration: "cluster_ingest",
    probe: ["node", "-v"],
  },
  {
    id: "axe",
    name: "axe-core",
    component: "a11y",
    composeProfile: "qep-a11y",
    containerName: "apzqep-testing-axe-runner-1",
    artefactDir: "quality/out/axe",
    integration: "cluster_ingest",
    probe: ["node", "-v"],
  },
  {
    id: "pa11y",
    name: "Pa11y",
    component: "a11y",
    composeProfile: "qep-a11y",
    containerName: "apzqep-testing-pa11y-runner-1",
    artefactDir: "quality/out/pa11y",
    integration: "cluster_ingest",
    probe: ["node", "-v"],
  },
  {
    id: "lighthouse",
    name: "Lighthouse",
    component: "a11y",
    composeProfile: "qep-a11y",
    containerName: "apzqep-testing-lighthouse-runner-1",
    artefactDir: "quality/out/lighthouse",
    integration: "cluster_ingest",
    probe: ["lighthouse", "--version"],
  },
  {
    id: "k6",
    name: "k6",
    component: "perf",
    composeProfile: "qep-perf",
    containerName: "apzqep-testing-k6-runner-1",
    artefactDir: "quality/out/k6",
    integration: "cluster_ingest",
    probe: ["k6", "version"],
  },
  {
    id: "jmeter",
    name: "Apache JMeter",
    component: "perf",
    composeProfile: "qep-perf",
    containerName: "apzqep-testing-jmeter-runner-1",
    artefactDir: "quality/out/jmeter",
    integration: "cluster_ingest",
    probe: ["jmeter", "-v"],
  },
  {
    id: "newman",
    name: "Newman",
    component: "api",
    composeProfile: "qep-api",
    containerName: "apzqep-testing-newman-runner-1",
    artefactDir: "quality/out/newman",
    integration: "cluster_ingest",
    probe: ["newman", "--version"],
  },
  {
    id: "allure",
    name: "Allure",
    component: "reporting",
    composeProfile: "qep-reporting",
    containerName: "apzqep-testing-allure-runner-1",
    artefactDir: "quality/out/allure",
    integration: "cluster_ingest",
    probe: ["true"],
  },
  {
    id: "sonar",
    name: "SonarQube Community",
    component: "codequality",
    composeProfile: "qep-codequality",
    containerName: "apzqep-testing-sonar-runner-1",
    artefactDir: "quality/out/sonar",
    integration: "optional",
    probe: ["true"],
  },
];

export const QEP_COMPONENT_PROFILES: Readonly<Record<QepToolComponent, string>> = {
  e2e: "qep-e2e",
  unit: "qep-unit",
  a11y: "qep-a11y",
  perf: "qep-perf",
  api: "qep-api",
  reporting: "qep-reporting",
  codequality: "qep-codequality",
};

export function listQualityRunnersForComponent(
  component: QepToolComponent,
): readonly QualityRunner[] {
  return QEP_QUALITY_RUNNERS.filter((runner) => runner.component === component);
}

export function getQualityRunner(id: string): QualityRunner | undefined {
  return QEP_QUALITY_RUNNERS.find((runner) => runner.id === id);
}
