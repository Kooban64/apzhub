/**
 * Failure taxonomy for the Quality Execution Toolchain.
 * Semantic distinguishability is required; names reuse existing QEP language
 * where it already exists (blocked / fail / skipped) rather than a second enum SoR.
 */
export const DISPATCH_STATUSES = [
  "queued",
  "running",
  "completed",
  "failed",
  "timed_out",
  "cancelled",
  "rejected",
] as const;
export type DispatchStatus = (typeof DISPATCH_STATUSES)[number];

export const FAILURE_CLASSES = [
  "test_failure",
  "runner_unavailable",
  "provider_unavailable",
  "invalid_configuration",
  "environment_unavailable",
  "authorization_rejected",
  "scope_rejected",
  "roe_rejected",
  "timeout",
  "cancelled",
  "ingest_failure",
] as const;
export type FailureClass = (typeof FAILURE_CLASSES)[number];

export const QUALITY_RESULTS = [
  "not_run",
  "pass",
  "fail",
  "blocked",
  "skipped",
] as const;
export type QualityResult = (typeof QUALITY_RESULTS)[number];

export function qualityResultFromOutcome(input: {
  readonly dispatchStatus: DispatchStatus;
  readonly failureClass?: FailureClass;
  readonly qualitySignal?: "pass" | "fail" | "unknown";
}): QualityResult {
  if (input.dispatchStatus === "cancelled") return "skipped";
  if (input.dispatchStatus === "rejected" || input.dispatchStatus === "failed") {
    return "blocked";
  }
  if (input.dispatchStatus === "timed_out") return "blocked";
  if (input.dispatchStatus !== "completed") return "not_run";
  if (input.qualitySignal === "fail") return "fail";
  if (input.qualitySignal === "pass") return "pass";
  return "blocked";
}
