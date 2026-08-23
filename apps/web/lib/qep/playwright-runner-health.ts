import type { EnvVars } from "@/lib/env-vars";
import { probeManagedRunnerHealth } from "@apzhub/quality-execution";

/**
 * Playwright runner health against apzqep-testing cluster.
 * Env flags are not production health authority (QXT-020).
 */

export type PlaywrightRunnerHealth = {
  readonly liveFlag: boolean;
  readonly configured: boolean;
  readonly healthy: boolean;
  readonly containerName?: string;
  readonly detail: string;
  readonly dryRunDefault: boolean;
};

export function resolvePlaywrightRunnerHealth(
  env: EnvVars = process.env,
): PlaywrightRunnerHealth {
  const liveFlag =
    (env.APZHUB_AUTOMATION_LIVE ?? "").toLowerCase() === "true" ||
    env.APZHUB_AUTOMATION_LIVE === "1";
  const containerName =
    env.APZHUB_PLAYWRIGHT_RUNNER_CONTAINER?.trim() ||
    "apzqep-testing-playwright-runner-1";
  return {
    liveFlag,
    configured: Boolean(containerName),
    healthy: false,
    containerName,
    detail:
      "Synchronous health uses docker inspect via probePlaywrightRunnerHealth(). Env RUNNER_HEALTHY is not authority.",
    dryRunDefault: true,
  };
}

export async function probePlaywrightRunnerHealth(): Promise<PlaywrightRunnerHealth> {
  const base = resolvePlaywrightRunnerHealth();
  const probed = await probeManagedRunnerHealth("playwright");
  return {
    ...base,
    healthy: probed.ok,
    detail: probed.detail,
    dryRunDefault: !probed.ok,
  };
}
