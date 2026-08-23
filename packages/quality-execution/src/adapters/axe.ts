import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { ExecutionAdapter } from "../domain/types";
import {
  composeExecArgs,
  defaultExecFn,
  qualityWorkRoot,
  testingComposeFile,
  type ExecFn,
} from "./docker-exec";
import { probeManagedRunnerHealth } from "./health";

export const AXE_ADAPTER_VERSION = "1.0.0";
export const AXE_CORE_PIN = "axe-core@4.10.3";

export function createAxeAdapter(execFn: ExecFn = defaultExecFn): ExecutionAdapter {
  return {
    adapterId: "axe",
    adapterVersion: AXE_ADAPTER_VERSION,
    async health() {
      return probeManagedRunnerHealth("playwright", execFn);
    },
    async execute(request) {
      const health = await probeManagedRunnerHealth("playwright", execFn);
      if (!health.ok) {
        return {
          dispatchStatus: "failed",
          failureClass: "runner_unavailable",
          qualitySignal: "unknown",
          summary: health.detail,
          diagnostics: { health },
          evidence: [],
          errorMessage: health.detail,
          engine: "axe-core",
          engineVersion: AXE_CORE_PIN,
          runnerProfile: "qep-e2e",
        };
      }
      const url = request.baseUrl?.trim();
      if (!url) {
        return {
          dispatchStatus: "rejected",
          failureClass: "environment_unavailable",
          qualitySignal: "unknown",
          summary: "Application Environment baseUrl is required for axe",
          diagnostics: {},
          evidence: [],
          errorMessage: "environment.baseUrl.required",
          engine: "axe-core",
          engineVersion: AXE_CORE_PIN,
          runnerProfile: "qep-e2e",
        };
      }
      const jobDir = join(qualityWorkRoot(), "jobs", request.dispatch.id);
      mkdirSync(jobDir, { recursive: true });
      const script = `const { chromium } = require('playwright');
const axe = require('axe-core');
const fs = require('fs');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const result = { url: process.env.QXT_URL, violations: [], error: '' };
  try {
    await page.goto(process.env.QXT_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.addScriptTag({ content: axe.source });
    const raw = await page.evaluate(async () => await window.axe.run());
    result.violations = raw.violations.map((item) => ({ id: item.id, impact: item.impact, help: item.help, nodes: item.nodes.length }));
    fs.writeFileSync('/work/jobs/${request.dispatch.id}/axe.json', JSON.stringify(result));
  } catch (error) {
    result.error = error instanceof Error ? error.message : String(error);
    fs.writeFileSync('/work/jobs/${request.dispatch.id}/axe.json', JSON.stringify(result));
    await browser.close();
    process.exit(2);
  }
  await browser.close();
})();
`;
      writeFileSync(join(jobDir, "axe.cjs"), script, "utf8");
      writeFileSync(
        join(jobDir, "axe.sh"),
        `#!/bin/sh
set -e
export PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
export PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
npm install --no-save --prefix "/work/jobs/${request.dispatch.id}" playwright@1.62.1 axe-core@4.10.3 >/tmp/qxt-axe-npm.log 2>&1
export NODE_PATH="/work/jobs/${request.dispatch.id}/node_modules"
node "/work/jobs/${request.dispatch.id}/axe.cjs"
`,
        "utf8",
      );
      const execResult = await execFn(
        "docker",
        composeExecArgs({
          composeFile: testingComposeFile(),
          project: "apzqep-testing",
          service: "playwright-runner",
          command: [
            "env",
            `QXT_URL=${url}`,
            "sh",
            `/work/jobs/${request.dispatch.id}/axe.sh`,
          ],
        }),
        { timeoutMs: request.timeoutMs },
      );
      let report: {
        violations?: readonly { id?: string; impact?: string }[];
        error?: string;
      } = {};
      try {
        report = JSON.parse(
          readFileSync(join(jobDir, "axe.json"), "utf8"),
        ) as typeof report;
      } catch {
        report = {};
      }
      if (!report.violations && execResult.code !== 0) {
        return {
          dispatchStatus: "failed",
          failureClass: "provider_unavailable",
          qualitySignal: "unknown",
          summary: execResult.stderr.slice(0, 500) || "axe did not produce a report",
          diagnostics: {
            code: execResult.code,
            stderr: execResult.stderr.slice(0, 4000),
          },
          evidence: [],
          engine: "axe-core",
          engineVersion: AXE_CORE_PIN,
          runnerProfile: "qep-e2e",
        };
      }
      const violations = report.violations ?? [];
      const passed = execResult.code === 0 && violations.length === 0;
      return {
        dispatchStatus: "completed",
        ...(passed ? {} : { failureClass: "test_failure" as const }),
        qualitySignal: passed ? "pass" : "fail",
        summary: passed
          ? `axe-core found no violations at ${url}`
          : `axe-core found ${violations.length} violation(s) at ${url}`,
        diagnostics: {
          violationIds: violations.map((item) => item.id).filter(Boolean),
          code: execResult.code,
        },
        evidence: [
          {
            title: "axe-core violations",
            mediaType: "application/json",
            body: JSON.stringify({
              url,
              violationCount: violations.length,
              violationIds: violations.map((item) => item.id),
              engineVersion: AXE_CORE_PIN,
            }),
          },
        ],
        engine: "axe-core",
        engineVersion: AXE_CORE_PIN,
        runnerProfile: "qep-e2e",
        providerNativeRef: `file:${join(jobDir, "axe.json")}`,
      };
    },
  };
}
