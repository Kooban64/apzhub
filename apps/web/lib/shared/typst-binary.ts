/**
 * Shared Typst PDF binary resolution.
 * PDF formatting is a platform utility — not a QEP or PEN product tool.
 * Canonical host path: `{APZTOOLS_ROOT}/shared/pdf/typst`
 */

import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

import type { EnvVars } from "@/lib/env-vars";

export function resolveApztoolsRoot(env: EnvVars = process.env): string {
  const configured = env.APZTOOLS_ROOT?.trim();
  if (configured) return configured;
  return join(homedir(), "apztools");
}

export function resolveSharedPdfDir(env: EnvVars = process.env): string {
  return join(resolveApztoolsRoot(env), "shared", "pdf");
}

/** Prefer env, then shared apztools binary, then repo-local tooling copy. */
export function resolveTypstBinary(env: EnvVars = process.env): string | undefined {
  const configured = env.APZHUB_TYPST_BIN?.trim();
  if (configured && existsSync(configured)) return configured;

  const shared = join(resolveSharedPdfDir(env), "typst");
  if (existsSync(shared)) return shared;

  const local = join(process.cwd(), "tooling/bin/typst");
  if (existsSync(local)) return local;

  return undefined;
}
