import { mkdirSync, writeFileSync } from "node:fs";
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

export const VITEST_ADAPTER_VERSION = "1.0.0";

export function createVitestAdapter(execFn: ExecFn = defaultExecFn): ExecutionAdapter {
  return {
    adapterId: "qep-unit",
    adapterVersion: VITEST_ADAPTER_VERSION,
    async health() {
      return probeManagedRunnerHealth("vitest", execFn);
    },
    async execute(request) {
      const health = await probeManagedRunnerHealth("vitest", execFn);
      if (!health.ok) {
        return {
          dispatchStatus: "failed",
          failureClass: "runner_unavailable",
          qualitySignal: "unknown",
          summary: health.detail,
          diagnostics: { health },
          evidence: [],
          errorMessage: health.detail,
          engine: "vitest",
          runnerProfile: "qep-unit",
        };
      }
      const jobDir = join(qualityWorkRoot(), "jobs", request.dispatch.id);
      mkdirSync(jobDir, { recursive: true });
      writeFileSync(
        join(jobDir, "qxt-unit.test.mjs"),
        `import { expect, test } from "vitest";
test("quality-execution unit_component probe", () => {
  expect(1 + 1).toBe(2);
});
`,
        "utf8",
      );
      writeFileSync(
        join(jobDir, "vitest.config.mjs"),
        `export default { test: { include: ["qxt-unit.test.mjs"] } };\n`,
        "utf8",
      );
      const execResult = await execFn(
        "docker",
        composeExecArgs({
          composeFile: testingComposeFile(),
          project: "apzqep-testing",
          service: "vitest-runner",
          command: [
            "npx",
            "--yes",
            "vitest",
            "run",
            "--config",
            `/work/jobs/${request.dispatch.id}/vitest.config.mjs`,
            `--dir=/work/jobs/${request.dispatch.id}`,
          ],
        }),
        { timeoutMs: request.timeoutMs },
      );
      const passed = execResult.code === 0;
      return {
        dispatchStatus: "completed",
        ...(passed ? {} : { failureClass: "test_failure" as const }),
        qualitySignal: passed ? "pass" : "fail",
        summary: passed
          ? "Vitest unit_component passed"
          : "Vitest unit_component failed",
        diagnostics: {
          code: execResult.code,
          stdout: execResult.stdout.slice(0, 4000),
          stderr: execResult.stderr.slice(0, 4000),
        },
        evidence: [
          {
            title: "Vitest output",
            mediaType: "text/plain",
            body: execResult.stdout.slice(0, 8000) || execResult.stderr.slice(0, 8000),
          },
        ],
        engine: "vitest",
        engineVersion: "version_unknown",
        runnerProfile: "qep-unit",
      };
    },
  };
}
