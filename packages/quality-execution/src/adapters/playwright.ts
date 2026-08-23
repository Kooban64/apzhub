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

export const PLAYWRIGHT_ADAPTER_VERSION = "1.0.0";
export const PLAYWRIGHT_IMAGE_PIN = "mcr.microsoft.com/playwright:v1.62.1-jammy";

export function createPlaywrightAdapter(
  execFn: ExecFn = defaultExecFn,
): ExecutionAdapter {
  return {
    adapterId: "playwright",
    adapterVersion: PLAYWRIGHT_ADAPTER_VERSION,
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
          engine: "playwright",
          engineVersion: PLAYWRIGHT_IMAGE_PIN,
          runnerProfile: "qep-e2e",
        };
      }
      const url = request.baseUrl?.trim();
      if (!url) {
        return {
          dispatchStatus: "rejected",
          failureClass: "environment_unavailable",
          qualitySignal: "unknown",
          summary: "Application Environment baseUrl is required for Playwright",
          diagnostics: {},
          evidence: [],
          errorMessage: "environment.baseUrl.required",
          engine: "playwright",
          engineVersion: PLAYWRIGHT_IMAGE_PIN,
          runnerProfile: "qep-e2e",
        };
      }
      const jobDir = join(qualityWorkRoot(), "jobs", request.dispatch.id);
      mkdirSync(jobDir, { recursive: true });
      const script = `const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  await context.tracing.start({ screenshots: true, snapshots: true });
  const page = await context.newPage();
  const result = { url: process.env.QXT_URL, ok: false, title: '', error: '' };
  try {
    await page.goto(process.env.QXT_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    result.title = await page.title();
    result.ok = true;
    await page.screenshot({ path: '/work/jobs/${request.dispatch.id}/page.png', fullPage: true });
  } catch (error) {
    result.error = error instanceof Error ? error.message : String(error);
  }
  await context.tracing.stop({ path: '/work/jobs/${request.dispatch.id}/trace.zip' }).catch(() => undefined);
  await browser.close();
  require('fs').writeFileSync('/work/jobs/${request.dispatch.id}/result.json', JSON.stringify(result));
  if (!result.ok) process.exit(2);
})();
`;
      writeFileSync(join(jobDir, "run.cjs"), script, "utf8");
      writeFileSync(
        join(jobDir, "run.sh"),
        `#!/bin/sh
set -e
export PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
export PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
npm install --no-save --prefix "/work/jobs/${request.dispatch.id}" playwright@1.62.1 >/tmp/qxt-pw-npm.log 2>&1
export NODE_PATH="/work/jobs/${request.dispatch.id}/node_modules"
node "/work/jobs/${request.dispatch.id}/run.cjs"
`,
        "utf8",
      );
      const started = Date.now();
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
            `/work/jobs/${request.dispatch.id}/run.sh`,
          ],
        }),
        { timeoutMs: request.timeoutMs },
      );
      if (Date.now() - started >= request.timeoutMs) {
        return {
          dispatchStatus: "timed_out",
          failureClass: "timeout",
          qualitySignal: "unknown",
          summary: "Playwright dispatch timed out",
          diagnostics: { execResult },
          evidence: [],
          engine: "playwright",
          engineVersion: PLAYWRIGHT_IMAGE_PIN,
          runnerProfile: "qep-e2e",
        };
      }
      const reportPath = join(jobDir, "result.json");
      let report: { ok?: boolean; title?: string; error?: string } = {};
      try {
        report = JSON.parse(readFileSync(reportPath, "utf8")) as {
          ok?: boolean;
          title?: string;
          error?: string;
        };
      } catch {
        report = {};
      }
      const passed = execResult.code === 0 && report.ok === true;
      return {
        dispatchStatus: passed || execResult.code === 2 ? "completed" : "failed",
        ...(passed ? {} : { failureClass: "test_failure" as const }),
        qualitySignal: passed ? "pass" : "fail",
        summary: passed
          ? `Playwright navigated ${url}`
          : report.error || execResult.stderr || "Playwright execution failed",
        diagnostics: {
          execResult: {
            code: execResult.code,
            stdout: execResult.stdout.slice(0, 4000),
            stderr: execResult.stderr.slice(0, 4000),
          },
          report,
        },
        evidence: [
          {
            title: "Playwright result",
            mediaType: "application/json",
            body: JSON.stringify({ url, report, imagePin: PLAYWRIGHT_IMAGE_PIN }),
          },
        ],
        engine: "playwright",
        engineVersion: PLAYWRIGHT_IMAGE_PIN,
        runnerProfile: "qep-e2e",
        providerNativeRef: `file:${reportPath}`,
      };
    },
  };
}
