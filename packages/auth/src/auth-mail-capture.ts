/**
 * Non-production capture of auth transactional URLs when SMTP is unavailable.
 * Never logs the URL. Never used as a client-side verification assertion.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export type AuthMailCapture = {
  readonly kind: "verification" | "reset";
  readonly to: string;
  readonly createdAt: string;
};

function captureEnabled(): boolean {
  return process.env.NEXT_PUBLIC_E2E_TEST_HOOKS === "true";
}

function dataDir(): string {
  const override = process.env.APZHUB_QEP_DATA_DIR?.trim();
  const cwd = process.cwd();
  const base = override
    ? override
    : cwd.endsWith("/apps/web") || cwd.endsWith("\\apps/web")
      ? join(cwd, ".data")
      : join(cwd, "apps/web/.data");
  return join(base, "auth-mail");
}

export function captureAuthMailIfAllowed(input: {
  readonly kind: "verification" | "reset";
  readonly to: string;
  readonly url: string;
}): void {
  if (!captureEnabled()) return;
  mkdirSync(dataDir(), { recursive: true });
  writeFileSync(
    join(dataDir(), "last.json"),
    JSON.stringify(
      {
        kind: input.kind,
        to: input.to.trim().toLowerCase(),
        url: input.url,
        createdAt: new Date().toISOString(),
      },
      null,
      2,
    ),
    { encoding: "utf8", mode: 0o600 },
  );
}
