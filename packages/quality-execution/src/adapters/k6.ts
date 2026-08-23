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

export const K6_ADAPTER_VERSION = "1.0.0";
export const K6_IMAGE_PIN = "grafana/k6:2.1.0";

export function createK6Adapter(execFn: ExecFn = defaultExecFn): ExecutionAdapter {
  return {
    adapterId: "k6",
    adapterVersion: K6_ADAPTER_VERSION,
    async health() {
      return probeManagedRunnerHealth("k6", execFn);
    },
    async execute(request) {
      const health = await probeManagedRunnerHealth("k6", execFn);
      if (!health.ok) {
        return {
          dispatchStatus: "failed",
          failureClass: "runner_unavailable",
          qualitySignal: "unknown",
          summary: health.detail,
          diagnostics: { health },
          evidence: [],
          errorMessage: health.detail,
          engine: "k6",
          engineVersion: K6_IMAGE_PIN,
          runnerProfile: "qep-perf",
        };
      }
      const url = request.baseUrl?.trim();
      if (!url) {
        return {
          dispatchStatus: "rejected",
          failureClass: "environment_unavailable",
          qualitySignal: "unknown",
          summary: "Application Environment baseUrl is required for k6",
          diagnostics: {},
          evidence: [],
          errorMessage: "environment.baseUrl.required",
          engine: "k6",
          engineVersion: K6_IMAGE_PIN,
          runnerProfile: "qep-perf",
        };
      }
      const jobDir = join(qualityWorkRoot(), "jobs", request.dispatch.id);
      mkdirSync(jobDir, { recursive: true });
      const script = `import http from 'k6/http';
import { check } from 'k6';
export const options = {
  vus: 1,
  duration: '5s',
  thresholds: { http_req_failed: ['rate<0.95'], http_req_duration: ['p(95)<5000'] },
};
export default function () {
  const res = http.get(__ENV.QXT_URL);
  check(res, { 'status is not 0': (r) => r.status !== 0 });
}
`;
      writeFileSync(join(jobDir, "script.js"), script, "utf8");
      const summaryPath = `/work/jobs/${request.dispatch.id}/k6-summary.json`;
      const execResult = await execFn(
        "docker",
        composeExecArgs({
          composeFile: testingComposeFile(),
          project: "apzqep-testing",
          service: "k6-runner",
          command: [
            "k6",
            "run",
            "-e",
            `QXT_URL=${url}`,
            "--summary-export",
            summaryPath,
            `/work/jobs/${request.dispatch.id}/script.js`,
          ],
        }),
        { timeoutMs: request.timeoutMs },
      );
      let summary: Record<string, unknown> = {};
      try {
        summary = JSON.parse(
          readFileSync(join(jobDir, "k6-summary.json"), "utf8"),
        ) as Record<string, unknown>;
      } catch {
        summary = {};
      }
      const passed = execResult.code === 0;
      return {
        dispatchStatus: passed || execResult.code === 99 ? "completed" : "failed",
        ...(passed ? {} : { failureClass: "test_failure" as const }),
        qualitySignal: passed ? "pass" : "fail",
        summary: passed
          ? `k6 thresholds met for ${url}`
          : `k6 thresholds missed or run failed for ${url}`,
        diagnostics: {
          code: execResult.code,
          stderr: execResult.stderr.slice(0, 4000),
          metrics: summary.metrics ?? null,
        },
        evidence: [
          {
            title: "k6 summary",
            mediaType: "application/json",
            body: JSON.stringify({
              url,
              code: execResult.code,
              imagePin: K6_IMAGE_PIN,
              summary,
            }),
          },
        ],
        engine: "k6",
        engineVersion: K6_IMAGE_PIN,
        runnerProfile: "qep-perf",
        providerNativeRef: `file:${join(jobDir, "k6-summary.json")}`,
      };
    },
  };
}
