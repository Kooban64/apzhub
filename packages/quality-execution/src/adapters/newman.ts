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

export const NEWMAN_ADAPTER_VERSION = "1.0.0";
export const NEWMAN_IMAGE_PIN = "postman/newman:6-alpine";

export function createNewmanAdapter(execFn: ExecFn = defaultExecFn): ExecutionAdapter {
  return {
    adapterId: "newman",
    adapterVersion: NEWMAN_ADAPTER_VERSION,
    async health() {
      return probeManagedRunnerHealth("newman", execFn);
    },
    async execute(request) {
      const health = await probeManagedRunnerHealth("newman", execFn);
      if (!health.ok) {
        return {
          dispatchStatus: "failed",
          failureClass: "runner_unavailable",
          qualitySignal: "unknown",
          summary: health.detail,
          diagnostics: { health },
          evidence: [],
          errorMessage: health.detail,
          engine: "newman",
          engineVersion: NEWMAN_IMAGE_PIN,
          runnerProfile: "qep-api",
        };
      }
      const url = request.baseUrl?.trim();
      if (!url) {
        return {
          dispatchStatus: "rejected",
          failureClass: "environment_unavailable",
          qualitySignal: "unknown",
          summary: "Application Environment baseUrl is required for Newman",
          diagnostics: {},
          evidence: [],
          errorMessage: "environment.baseUrl.required",
          engine: "newman",
          engineVersion: NEWMAN_IMAGE_PIN,
          runnerProfile: "qep-api",
        };
      }
      const jobDir = join(qualityWorkRoot(), "jobs", request.dispatch.id);
      mkdirSync(jobDir, { recursive: true });
      const collection = {
        info: {
          name: request.assetRef ?? "qxt-ephemeral-environment-probe",
          schema:
            "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
        },
        item: [
          {
            name: "Environment probe",
            request: { method: "GET", url },
          },
        ],
      };
      writeFileSync(
        join(jobDir, "collection.json"),
        JSON.stringify(collection),
        "utf8",
      );
      const reportRel = `jobs/${request.dispatch.id}/newman-report.json`;
      const execResult = await execFn(
        "docker",
        composeExecArgs({
          composeFile: testingComposeFile(),
          project: "apzqep-testing",
          service: "newman-runner",
          command: [
            "newman",
            "run",
            `/work/${reportRel.replace("newman-report.json", "collection.json")}`,
            "--reporters",
            "cli,json",
            "--reporter-json-export",
            `/work/${reportRel}`,
          ],
        }),
        { timeoutMs: request.timeoutMs },
      );
      let report: Record<string, unknown> = {};
      try {
        report = JSON.parse(
          readFileSync(join(qualityWorkRoot(), reportRel), "utf8"),
        ) as Record<string, unknown>;
      } catch {
        report = { parseError: true };
      }
      const run = report.run as
        { stats?: { assertions?: { failed?: number } } } | undefined;
      const failed = run?.stats?.assertions?.failed ?? (execResult.code === 0 ? 0 : 1);
      const passed = execResult.code === 0 && failed === 0;
      return {
        dispatchStatus: "completed",
        ...(passed ? {} : { failureClass: "test_failure" as const }),
        qualitySignal: passed ? "pass" : "fail",
        summary: passed
          ? `Newman probed ${url}`
          : `Newman failed ${failed} assertion(s) against ${url}`,
        diagnostics: {
          code: execResult.code,
          stderr: execResult.stderr.slice(0, 4000),
          failed,
        },
        evidence: [
          {
            title: "Newman report",
            mediaType: "application/json",
            body: JSON.stringify({
              url,
              assetRef: request.assetRef ?? "ephemeral-environment-probe",
              failed,
              imagePin: NEWMAN_IMAGE_PIN,
            }),
          },
        ],
        engine: "newman",
        engineVersion: NEWMAN_IMAGE_PIN,
        runnerProfile: "qep-api",
        providerNativeRef: `file:${join(qualityWorkRoot(), reportRel)}`,
      };
    },
  };
}
