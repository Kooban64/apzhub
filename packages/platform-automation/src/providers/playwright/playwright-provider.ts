import { createHash, randomUUID } from "node:crypto";

import type {
  AutomationArtifact,
  AutomationProviderDescriptor,
} from "../../contracts/execution";
import type {
  AutomationProvider,
  ProviderExecutionContext,
  ProviderExecutionResult,
} from "../../contracts/provider";

export interface PlaywrightProviderOptions {
  /** Force dry-run even when Playwright is installed. */
  readonly forceDryRun?: boolean;
}

const DESCRIPTOR: AutomationProviderDescriptor = {
  providerId: "playwright",
  name: "Playwright Provider",
  version: "0.1.0",
  status: "active",
  capabilities: [
    "browser-lifecycle",
    "projects",
    "workers",
    "retries",
    "timeouts",
    "parallel",
    "screenshots",
    "videos",
    "traces",
    "artifact-collection",
    "result-publication",
    "evidence-publication",
    "dry-run",
  ],
};

function artifact(
  kind: AutomationArtifact["kind"],
  name: string,
  contentType: string,
  payload?: string | Buffer,
): AutomationArtifact {
  const body =
    typeof payload === "undefined"
      ? Buffer.from(name)
      : typeof payload === "string"
        ? Buffer.from(payload)
        : payload;
  return {
    artifactId: randomUUID(),
    kind,
    name,
    contentType,
    uri: `memory://playwright/${name}`,
    bytes: body.byteLength,
    sha256: createHash("sha256").update(body).digest("hex"),
    contentBase64: body.toString("base64"),
    createdAt: new Date().toISOString(),
  };
}

/**
 * Playwright execution provider.
 * The Automation Engine never imports this module — only the registry/bootstrap does.
 */
export class PlaywrightAutomationProvider implements AutomationProvider {
  readonly descriptor = DESCRIPTOR;
  private readonly forceDryRun: boolean;

  constructor(options: PlaywrightProviderOptions = {}) {
    this.forceDryRun = options.forceDryRun ?? false;
  }

  async prepare(_context: ProviderExecutionContext): Promise<void> {
    // Browser / project preparation happens in execute (or dry-run metadata).
  }

  async execute(context: ProviderExecutionContext): Promise<ProviderExecutionResult> {
    const dryRun = this.forceDryRun || context.options.dryRun === true;
    if (dryRun) {
      return this.executeDryRun(context);
    }
    return this.refuseInProcessLive();
  }

  async health(): Promise<{ readonly ok: boolean; readonly detail?: string }> {
    try {
      await import("playwright");
      return { ok: true, detail: "playwright module available" };
    } catch {
      return { ok: true, detail: "playwright optional — dry-run available" };
    }
  }

  private async executeDryRun(
    context: ProviderExecutionContext,
  ): Promise<ProviderExecutionResult> {
    const startedAt = new Date().toISOString();
    const artifacts: AutomationArtifact[] = [
      artifact(
        "metadata",
        "execution-metadata.json",
        "application/json",
        JSON.stringify({
          provider: "playwright",
          mode: "dry-run",
          target: context.target,
          workers: context.options.workers ?? 1,
          attempt: context.attempt,
        }),
      ),
      artifact("log", "provider.log", "text/plain", "Playwright dry-run completed"),
      artifact(
        "timing",
        "timing.json",
        "application/json",
        JSON.stringify({ mode: "dry-run" }),
      ),
    ];

    if (context.options.collectScreenshots !== false) {
      artifacts.push(
        artifact(
          "screenshot",
          "dry-run-screenshot.png",
          "image/png",
          "PNG_PLACEHOLDER",
        ),
      );
    }
    if (context.options.collectTraces !== false) {
      artifacts.push(
        artifact("trace", "dry-run-trace.zip", "application/zip", "TRACE_PLACEHOLDER"),
      );
    }
    if (context.options.collectVideos) {
      artifacts.push(
        artifact("video", "dry-run-video.webm", "video/webm", "VIDEO_PLACEHOLDER"),
      );
    }
    if (context.options.collectConsole !== false) {
      artifacts.push(
        artifact("console", "console.log", "text/plain", "console: dry-run"),
      );
    }
    if (context.options.collectNetworkLogs) {
      artifacts.push(artifact("network", "network.har", "application/json", "{}"));
    }

    const finishedAt = new Date().toISOString();
    return {
      ok: true,
      summary: `Playwright dry-run OK for ${context.target.name}`,
      artifacts,
      timing: {
        startedAt,
        finishedAt,
        durationMs: Math.max(1, Date.parse(finishedAt) - Date.parse(startedAt)),
      },
    };
  }

  private refuseInProcessLive(): ProviderExecutionResult {
    return {
      ok: false,
      summary:
        "Playwright in-process live execution is not a production path. Use managed_runner → quality-execution Playwright adapter.",
      artifacts: [
        artifact("log", "error.log", "text/plain", "INPROCESS_LIVE_DISABLED"),
      ],
      errorMessage: "INPROCESS_LIVE_DISABLED",
    };
  }
}

export function createPlaywrightProvider(
  options?: PlaywrightProviderOptions,
): AutomationProvider {
  return new PlaywrightAutomationProvider(options);
}
