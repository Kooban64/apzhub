export {
  DISPATCH_STATUSES,
  FAILURE_CLASSES,
  QUALITY_RESULTS,
  qualityResultFromOutcome,
  type DispatchStatus,
  type FailureClass,
  type QualityResult,
} from "./domain/failure";
export { assertNoRawSecretText, assertNoRawSecretsInRecord } from "./domain/secrets";
export type {
  AdapterEvidence,
  AdapterExecutionRequest,
  AdapterExecutionResult,
  CapabilityResolution,
  ExecutionAdapter,
  QualityDispatchRecord,
  ResolvedProviderId,
} from "./domain/types";
export {
  resolveCapability,
  CapabilityResolverError,
} from "./resolver/capability-resolver";
export {
  createMemoryDispatchStore,
  hashCallbackToken,
  newCallbackToken,
  type QualityDispatchStore,
} from "./dispatch/store";
export { createPostgresDispatchStore } from "./dispatch/postgres-store";
export {
  createQualityExecutionOrchestrator,
  createInMemoryOrchestrator,
  type StartPlanInput,
  type StartPlanResult,
  type EnvironmentBinding,
  type ExecutionTargetBinding,
  type QualityExecutionOrchestratorDeps,
} from "./orchestrator/orchestrator";
export { createPlaywrightAdapter, PLAYWRIGHT_IMAGE_PIN } from "./adapters/playwright";
export { createNewmanAdapter, NEWMAN_IMAGE_PIN } from "./adapters/newman";
export { createAxeAdapter } from "./adapters/axe";
export { createK6Adapter, K6_IMAGE_PIN } from "./adapters/k6";
export { createVitestAdapter } from "./adapters/vitest";
export { createApzpenAdapter, APZPEN_ADAPTER_VERSION } from "./adapters/apzpen";
export type {
  PenExecutionPort,
  PenDispatchOutcome,
  PenDispatchRequest,
} from "./adapters/apzpen";
export { createCiAdapter } from "./adapters/ci";
export type {
  CiExecutionPort,
  CiPlanDispatchRequest,
  CiPlanDispatchOutcome,
} from "./adapters/ci";
export { probeManagedRunnerHealth, QA_RUNNER_CONTAINERS } from "./adapters/health";
export {
  defaultExecFn,
  inspectContainerRunning,
  type ExecFn,
} from "./adapters/docker-exec";
export { assertCallbackIsolation } from "./ingest/callback-guard";
