import { describe, expect, it } from "vitest";

import { probeManagedRunnerHealth } from "./health";
import type { ExecFn } from "./docker-exec";

describe("QXT-020 runner health", () => {
  it("does not treat RUNNER_HEALTHY=true as production authority", async () => {
    const previous = process.env.RUNNER_HEALTHY;
    process.env.RUNNER_HEALTHY = "true";
    const execFn: ExecFn = async () => ({
      code: 1,
      stdout: "false",
      stderr: "",
    });
    const result = await probeManagedRunnerHealth("playwright", execFn);
    expect(result.ok).toBe(false);
    expect(result.detail).toMatch(/not production health authority/i);
    if (previous === undefined) delete process.env.RUNNER_HEALTHY;
    else process.env.RUNNER_HEALTHY = previous;
  });
});
