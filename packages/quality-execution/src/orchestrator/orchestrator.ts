import { randomUUID } from "node:crypto";

import type {
  ExecutionSurface,
  InfrastructureTargetType,
  StrategyGroup,
  VerificationCapability,
} from "@apzhub/qep-test-management/domain";

import type { ExecutionAdapter, QualityDispatchRecord } from "../domain/types";
import { qualityResultFromOutcome } from "../domain/failure";
import { assertNoRawSecretsInRecord, assertNoRawSecretText } from "../domain/secrets";
import {
  createMemoryDispatchStore,
  hashCallbackToken,
  newCallbackToken,
  type QualityDispatchStore,
} from "../dispatch/store";
import {
  resolveCapability,
  CapabilityResolverError,
} from "../resolver/capability-resolver";
import {
  assertCallbackIsolation,
  type CallbackIngestInput,
} from "../ingest/callback-guard";

export const ORCHESTRATOR_ADAPTER_VERSION = "1.0.0";

export type EnvironmentBinding = {
  readonly id: string;
  readonly applicationId: string;
  readonly name: string;
  readonly baseUrl?: string;
  readonly status: string;
};

export type ExecutionTargetBinding = {
  readonly id: string;
  readonly applicationId: string;
  readonly targetType: string;
  readonly name: string;
  readonly config: Readonly<Record<string, unknown>>;
};

export type EvidenceCapturePort = (input: {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly testExecutionId: string;
  readonly dispatchId: string;
  readonly correlationId: string;
  readonly title: string;
  readonly mediaType: string;
  readonly body: string;
}) => Promise<string | undefined>;

export type CorrelatePort = (input: {
  readonly tenantId: string;
  readonly testExecutionId: string;
  readonly dispatchId: string;
  readonly correlationId: string;
}) => Promise<void>;

export type QualityExecutionOrchestratorDeps = {
  readonly store: QualityDispatchStore;
  readonly adapters: Readonly<Record<string, ExecutionAdapter>>;
  readonly evidence?: EvidenceCapturePort;
  readonly correlate?: CorrelatePort;
  readonly log?: (entry: Readonly<Record<string, unknown>>) => void;
  readonly now?: () => string;
  readonly id?: () => string;
  readonly timeoutMs?: number;
};

export type StartPlanInput = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly planId: string;
  readonly actorId: string;
  readonly permissions: readonly string[];
  readonly pentestEntitled: boolean;
  readonly testExecutionId: string;
  readonly correlationId: string;
  readonly idempotencyKey: string;
  readonly strategyGroups: readonly StrategyGroup[];
  readonly environments: readonly EnvironmentBinding[];
  readonly targets: readonly ExecutionTargetBinding[];
  readonly repositoryId?: string;
  readonly scmRef?: string;
};

export type StartPlanResult = {
  readonly correlationId: string;
  readonly dispatches: readonly QualityDispatchRecord[];
  readonly overallQualityResult: "not_run" | "pass" | "fail" | "blocked" | "skipped";
};

function fanIn(
  results: readonly QualityDispatchRecord[],
): StartPlanResult["overallQualityResult"] {
  if (results.length === 0) return "skipped";
  const qualities = results.map((row) => row.qualityResult);
  if (qualities.some((item) => item === "fail")) return "fail";
  if (qualities.some((item) => item === "blocked")) return "blocked";
  if (qualities.every((item) => item === "pass")) return "pass";
  if (qualities.every((item) => item === "skipped")) return "skipped";
  return "blocked";
}

export function createQualityExecutionOrchestrator(
  deps: QualityExecutionOrchestratorDeps,
) {
  const store = deps.store;
  const now = deps.now ?? (() => new Date().toISOString());
  const newId = deps.id ?? (() => `qxtd_${randomUUID()}`);
  const timeoutMs = deps.timeoutMs ?? 120_000;
  const log =
    deps.log ??
    ((entry: Readonly<Record<string, unknown>>) => {
      console.info(JSON.stringify({ channel: "quality-execution", ...entry }));
    });

  async function persistEvidence(
    dispatch: QualityDispatchRecord,
    bodies: readonly { title: string; mediaType: string; body: string }[],
  ): Promise<readonly string[]> {
    if (!deps.evidence) return [];
    const ids: string[] = [];
    for (const item of bodies) {
      assertNoRawSecretText(item.body, "evidence");
      try {
        const id = await deps.evidence({
          tenantId: dispatch.tenantId,
          applicationId: dispatch.applicationId,
          testExecutionId: dispatch.testExecutionId,
          dispatchId: dispatch.id,
          correlationId: dispatch.correlationId,
          title: item.title,
          mediaType: item.mediaType,
          body: item.body,
        });
        if (id) ids.push(id);
      } catch (error) {
        log({
          event: "quality_execution.ingest_failure",
          correlationId: dispatch.correlationId,
          dispatchId: dispatch.id,
          message: error instanceof Error ? error.message : String(error),
        });
      }
    }
    return ids;
  }

  async function runGroup(
    input: StartPlanInput,
    group: StrategyGroup,
  ): Promise<QualityDispatchRecord> {
    const idempotencyKey = `${input.idempotencyKey}:${group.id}`;
    const existing = await store.getByIdempotency(input.tenantId, idempotencyKey);
    if (existing) return existing;

    const timestamp = now();
    const callbackToken = newCallbackToken();
    const environment = group.environmentId
      ? input.environments.find((item) => item.id === group.environmentId)
      : undefined;
    const target = group.infrastructureTargetId
      ? input.targets.find((item) => item.id === group.infrastructureTargetId)
      : undefined;

    const fail = async (
      failureClass: QualityDispatchRecord["failureClass"],
      message: string,
      extra: Readonly<Record<string, unknown>> = {},
    ): Promise<QualityDispatchRecord> => {
      const record: QualityDispatchRecord = {
        id: newId(),
        tenantId: input.tenantId,
        applicationId: input.applicationId,
        planId: input.planId,
        strategyGroupId: group.id,
        testExecutionId: input.testExecutionId,
        correlationId: input.correlationId,
        idempotencyKey,
        callbackTokenHash: hashCallbackToken(callbackToken),
        verificationCapability: group.verificationCapability,
        ...(group.executionSurface
          ? { executionSurface: group.executionSurface as ExecutionSurface }
          : {}),
        infrastructureTargetType:
          (group.infrastructureTargetType as InfrastructureTargetType | undefined) ??
          "managed_runner",
        ...(group.infrastructureTargetId
          ? { infrastructureTargetId: group.infrastructureTargetId }
          : {}),
        ...(group.environmentId ? { environmentId: group.environmentId } : {}),
        providerId: "playwright",
        adapterId: "none",
        adapterVersion: ORCHESTRATOR_ADAPTER_VERSION,
        dispatchStatus: "rejected",
        failureClass,
        qualityResult: "blocked",
        completedAt: timestamp,
        strategySnapshot: { ...group },
        inputProvenance: {
          applicationId: input.applicationId,
          planId: input.planId,
          strategyGroupId: group.id,
          testExecutionId: input.testExecutionId,
          ...extra,
        },
        evidenceIds: [],
        errorMessage: message,
        createdAt: timestamp,
        updatedAt: timestamp,
        createdBy: input.actorId,
        updatedBy: input.actorId,
      };
      const saved = await store.create(record);
      log({
        event: "quality_execution.dispatch.rejected",
        correlationId: input.correlationId,
        dispatchId: saved.id,
        failureClass,
        message,
      });
      return saved;
    };

    if (group.verificationCapability === "manual_verification") {
      return fail("cancelled", "manual_verification is not orchestrated", {
        skipped: true,
      });
    }

    if (group.environmentId && !environment) {
      return fail("environment_unavailable", "strategy.environment.not_found");
    }
    if (environment && environment.applicationId !== input.applicationId) {
      return fail("invalid_configuration", "environment.application_mismatch");
    }
    if (group.infrastructureTargetId && !target) {
      return fail("invalid_configuration", "strategy.target.not_found");
    }
    if (target && target.applicationId !== input.applicationId) {
      return fail("invalid_configuration", "target.application_mismatch");
    }
    assertNoRawSecretsInRecord(target?.config, "execution_target.config");
    assertNoRawSecretText(environment?.baseUrl, "environment.baseUrl");

    const targetType = (group.infrastructureTargetType ?? target?.targetType) as
      InfrastructureTargetType | undefined;
    let resolution;
    try {
      const ciProvider =
        typeof target?.config.provider === "string" &&
        target.config.provider === "gitlab-ci"
          ? "gitlab-ci"
          : "github-actions";
      resolution = resolveCapability({
        capability: group.verificationCapability as VerificationCapability,
        ...(targetType ? { targetType } : {}),
        ...(group.executionSurface
          ? { surface: group.executionSurface as ExecutionSurface }
          : {}),
        ciProvider,
      });
    } catch (error) {
      const message =
        error instanceof CapabilityResolverError ? error.message : String(error);
      const code =
        error instanceof CapabilityResolverError ? error.code : "invalid_configuration";
      const failureClass =
        code === "REMOTE_HOST_NOT_EXECUTABLE"
          ? "invalid_configuration"
          : "invalid_configuration";
      return fail(failureClass, message);
    }

    const adapter = deps.adapters[resolution.adapterId];
    if (!adapter) {
      return fail("provider_unavailable", `adapter.${resolution.adapterId}.missing`);
    }

    const engagementId =
      typeof target?.config.engagementId === "string"
        ? target.config.engagementId
        : undefined;

    const record: QualityDispatchRecord = {
      id: newId(),
      tenantId: input.tenantId,
      applicationId: input.applicationId,
      planId: input.planId,
      strategyGroupId: group.id,
      testExecutionId: input.testExecutionId,
      correlationId: input.correlationId,
      idempotencyKey,
      callbackTokenHash: hashCallbackToken(callbackToken),
      verificationCapability: resolution.capability,
      ...(resolution.surface ? { executionSurface: resolution.surface } : {}),
      infrastructureTargetType: resolution.targetType,
      ...(group.infrastructureTargetId
        ? { infrastructureTargetId: group.infrastructureTargetId }
        : {}),
      ...(group.environmentId ? { environmentId: group.environmentId } : {}),
      providerId: resolution.providerId,
      adapterId: resolution.adapterId,
      adapterVersion: adapter.adapterVersion,
      dispatchStatus: "queued",
      qualityResult: "not_run",
      startedAt: timestamp,
      strategySnapshot: {
        id: group.id,
        name: group.name,
        verificationCapability: group.verificationCapability,
        executionSurface: group.executionSurface,
        environmentId: group.environmentId,
        environmentName: environment?.name,
        infrastructureTargetType: resolution.targetType,
        infrastructureTargetId: group.infrastructureTargetId,
        infrastructureTargetName: target?.name,
        automationMappingId: group.automationMappingId,
        testDataRef: group.testDataRef,
      },
      inputProvenance: {
        applicationId: input.applicationId,
        planId: input.planId,
        strategyGroupId: group.id,
        testExecutionId: input.testExecutionId,
        repositoryId: input.repositoryId,
        scmRef: input.scmRef,
        environmentId: environment?.id,
        environmentName: environment?.name,
        credentialRef:
          typeof target?.config.credentialRef === "string"
            ? target.config.credentialRef
            : undefined,
        engagementId,
        pentestEntitled: input.pentestEntitled,
        permissions: input.permissions,
        owner:
          typeof target?.config.owner === "string" ? target.config.owner : undefined,
        repo: typeof target?.config.repo === "string" ? target.config.repo : undefined,
        workflow:
          typeof target?.config.workflow === "string"
            ? target.config.workflow
            : undefined,
        projectId:
          typeof target?.config.projectId === "string"
            ? target.config.projectId
            : undefined,
        penTarget:
          typeof target?.config.target === "string"
            ? target.config.target
            : environment?.baseUrl,
        assetRef: group.testDataRef,
      },
      evidenceIds: [],
      createdAt: timestamp,
      updatedAt: timestamp,
      createdBy: input.actorId,
      updatedBy: input.actorId,
      ...(input.repositoryId ? { repositoryId: input.repositoryId } : {}),
      ...(input.scmRef ? { scmRef: input.scmRef } : {}),
    };
    assertNoRawSecretsInRecord(record.inputProvenance, "dispatch.inputProvenance");
    const created = await store.create(record);
    log({
      event: "quality_execution.dispatch.queued",
      correlationId: created.correlationId,
      dispatchId: created.id,
      capability: created.verificationCapability,
      target: created.infrastructureTargetType,
      provider: created.providerId,
    });

    const running = await store.update(input.tenantId, created.id, {
      dispatchStatus: "running",
      updatedAt: now(),
      updatedBy: input.actorId,
    });

    const adapterResult = await adapter.execute({
      dispatch: running,
      callbackToken,
      ...(environment?.baseUrl ? { baseUrl: environment.baseUrl } : {}),
      ...(typeof target?.config.credentialRef === "string"
        ? { credentialRef: target.config.credentialRef }
        : {}),
      ...(group.testDataRef ? { assetRef: group.testDataRef } : {}),
      timeoutMs,
    });

    const qualityResult = qualityResultFromOutcome({
      dispatchStatus: adapterResult.dispatchStatus,
      ...(adapterResult.failureClass
        ? { failureClass: adapterResult.failureClass }
        : {}),
      qualitySignal: adapterResult.qualitySignal,
    });
    const evidenceIds = await persistEvidence(running, adapterResult.evidence);
    if (deps.correlate) {
      await deps.correlate({
        tenantId: running.tenantId,
        testExecutionId: running.testExecutionId,
        dispatchId: running.id,
        correlationId: running.correlationId,
      });
    }
    const completed = await store.update(input.tenantId, created.id, {
      dispatchStatus: adapterResult.dispatchStatus,
      ...(adapterResult.failureClass
        ? { failureClass: adapterResult.failureClass }
        : {}),
      qualityResult,
      ...(adapterResult.engine ? { engine: adapterResult.engine } : {}),
      ...(adapterResult.engineVersion
        ? { engineVersion: adapterResult.engineVersion }
        : {}),
      ...(adapterResult.runnerProfile
        ? { runnerProfile: adapterResult.runnerProfile }
        : {}),
      ...(adapterResult.runnerVersion
        ? { runnerVersion: adapterResult.runnerVersion }
        : {}),
      ...(adapterResult.providerNativeRef
        ? { providerNativeRef: adapterResult.providerNativeRef }
        : {}),
      evidenceIds,
      completedAt: now(),
      updatedAt: now(),
      updatedBy: input.actorId,
      ...(adapterResult.errorMessage
        ? { errorMessage: adapterResult.errorMessage }
        : {}),
    });
    log({
      event: "quality_execution.dispatch.finished",
      correlationId: completed.correlationId,
      dispatchId: completed.id,
      dispatchStatus: completed.dispatchStatus,
      qualityResult: completed.qualityResult,
      failureClass: completed.failureClass,
      engine: completed.engine,
      engineVersion: completed.engineVersion,
    });
    return completed;
  }

  return {
    async startPlan(input: StartPlanInput): Promise<StartPlanResult> {
      const applicable = input.strategyGroups.filter(
        (group) => group.verificationCapability !== "manual_verification",
      );
      const dispatches = await Promise.all(
        applicable.map((group) => runGroup(input, group)),
      );
      return {
        correlationId: input.correlationId,
        dispatches,
        overallQualityResult: fanIn(dispatches),
      };
    },

    async ingestCallback(
      input: CallbackIngestInput & {
        readonly qualitySignal: "pass" | "fail" | "unknown";
        readonly dispatchStatus?: QualityDispatchRecord["dispatchStatus"];
        readonly failureClass?: QualityDispatchRecord["failureClass"];
        readonly evidence?: readonly {
          title: string;
          mediaType: string;
          body: string;
        }[];
        readonly engine?: string;
        readonly engineVersion?: string;
      },
    ): Promise<QualityDispatchRecord> {
      const dispatch = await store.getById(input.tenantId, input.dispatchId);
      const isolation = assertCallbackIsolation({ dispatch, callback: input });
      if (isolation || !dispatch) {
        throw new Error(`callback.${isolation ?? "unknown_dispatch"}`);
      }
      if (
        dispatch.dispatchStatus === "completed" &&
        dispatch.qualityResult !== "not_run"
      ) {
        return dispatch;
      }
      const dispatchStatus = input.dispatchStatus ?? "completed";
      const qualityResult = qualityResultFromOutcome({
        dispatchStatus,
        ...(input.failureClass ? { failureClass: input.failureClass } : {}),
        qualitySignal: input.qualitySignal,
      });
      const evidenceIds = [
        ...dispatch.evidenceIds,
        ...(await persistEvidence(dispatch, input.evidence ?? [])),
      ];
      return store.update(input.tenantId, dispatch.id, {
        dispatchStatus,
        ...(input.failureClass ? { failureClass: input.failureClass } : {}),
        qualityResult,
        evidenceIds,
        completedAt: now(),
        updatedAt: now(),
        ...(input.engine ? { engine: input.engine } : {}),
        ...(input.engineVersion ? { engineVersion: input.engineVersion } : {}),
      });
    },

    listByPlan(tenantId: string, planId: string) {
      return store.listByPlan(tenantId, planId);
    },
    listByCorrelation(tenantId: string, correlationId: string) {
      return store.listByCorrelation(tenantId, correlationId);
    },
  };
}

export function createInMemoryOrchestrator(
  adapters: Readonly<Record<string, ExecutionAdapter>>,
) {
  return createQualityExecutionOrchestrator({
    store: createMemoryDispatchStore(),
    adapters,
  });
}
