import { spawn } from "node:child_process";
import { join } from "node:path";

export type ExecResult = {
  readonly code: number;
  readonly stdout: string;
  readonly stderr: string;
};

export type ExecFn = (
  command: string,
  args: readonly string[],
  options?: { readonly timeoutMs?: number },
) => Promise<ExecResult>;

export function resolveApztoolsRoot(): string {
  return process.env.APZTOOLS_ROOT?.trim() || join("/home/ubuntu/apztools");
}

export function qualityWorkRoot(): string {
  return join(resolveApztoolsRoot(), "quality");
}

export function testingComposeFile(): string {
  return (
    process.env.APZHUB_TESTING_COMPOSE_FILE?.trim() ||
    join(
      process.cwd(),
      "infrastructure/docker/clusters/docker-compose.testing-cluster.yml",
    )
  );
}

export function pentestComposeFile(): string {
  return (
    process.env.APZHUB_PENTEST_COMPOSE_FILE?.trim() ||
    join(
      process.cwd(),
      "infrastructure/docker/clusters/docker-compose.pentest-cluster.yml",
    )
  );
}

export const defaultExecFn: ExecFn = (command, args, options) =>
  new Promise((resolve) => {
    const child = spawn(command, [...args], { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
    }, options?.timeoutMs ?? 120_000);
    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code: code ?? 1, stdout, stderr });
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      resolve({ code: 1, stdout, stderr: error.message });
    });
  });

export function composeExecArgs(input: {
  readonly composeFile: string;
  readonly project: string;
  readonly service: string;
  readonly command: readonly string[];
}): string[] {
  return [
    "compose",
    "-f",
    input.composeFile,
    "-p",
    input.project,
    "exec",
    "-T",
    input.service,
    ...input.command,
  ];
}

export async function inspectContainerRunning(
  containerName: string,
  execFn: ExecFn = defaultExecFn,
): Promise<{ readonly ok: boolean; readonly detail: string }> {
  const result = await execFn(
    "docker",
    ["inspect", "-f", "{{.State.Running}}", containerName],
    { timeoutMs: 8_000 },
  );
  const running = result.stdout.trim() === "true";
  if (running) {
    return { ok: true, detail: `${containerName} running` };
  }
  return {
    ok: false,
    detail: `${containerName} not running (${result.stderr.trim() || result.stdout.trim() || `exit ${result.code}`})`,
  };
}
