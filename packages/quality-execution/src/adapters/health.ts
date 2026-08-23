import { defaultExecFn, inspectContainerRunning, type ExecFn } from "./docker-exec";

export const QA_RUNNER_CONTAINERS = {
  playwright: "apzqep-testing-playwright-runner-1",
  newman: "apzqep-testing-newman-runner-1",
  axe: "apzqep-testing-axe-runner-1",
  k6: "apzqep-testing-k6-runner-1",
  vitest: "apzqep-testing-vitest-runner-1",
} as const;

export async function probeManagedRunnerHealth(
  runner: keyof typeof QA_RUNNER_CONTAINERS,
  execFn: ExecFn = defaultExecFn,
): Promise<{ readonly ok: boolean; readonly detail: string }> {
  const envClaim =
    (process.env.RUNNER_HEALTHY ?? "").toLowerCase() === "true" ||
    (process.env.APZHUB_PLAYWRIGHT_RUNNER_HEALTHY ?? "").toLowerCase() === "true";
  const inspected = await inspectContainerRunning(QA_RUNNER_CONTAINERS[runner], execFn);
  if (inspected.ok) return inspected;
  if (envClaim) {
    return {
      ok: false,
      detail: `${inspected.detail}; env RUNNER_HEALTHY is not production health authority`,
    };
  }
  return inspected;
}
