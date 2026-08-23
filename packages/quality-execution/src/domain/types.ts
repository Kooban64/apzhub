import type {
  ExecutionSurface,
  InfrastructureTargetType,
  VerificationCapability,
} from "@apzhub/qep-test-management/domain";

import type { DispatchStatus, FailureClass, QualityResult } from "./failure";

export type ResolvedProviderId =
  | "playwright"
  | "newman"
  | "axe"
  | "k6"
  | "vitest"
  | "apzpen"
  | "github-actions"
  | "gitlab-ci";

export type CapabilityResolution = {
  readonly capability: VerificationCapability;
  readonly targetType: InfrastructureTargetType;
  readonly surface?: ExecutionSurface;
  readonly providerId: ResolvedProviderId;
  readonly adapterId: string;
};

export type QualityDispatchRecord = {
  readonly id: string;
  readonly tenantId: string;
  readonly applicationId: string;
  readonly planId: string;
  readonly strategyGroupId: string;
  readonly testExecutionId: string;
  readonly correlationId: string;
  readonly idempotencyKey: string;
  readonly callbackTokenHash: string;
  readonly verificationCapability: VerificationCapability;
  readonly executionSurface?: ExecutionSurface;
  readonly infrastructureTargetType: InfrastructureTargetType;
  readonly infrastructureTargetId?: string;
  readonly environmentId?: string;
  readonly providerId: ResolvedProviderId;
  readonly adapterId: string;
  readonly adapterVersion: string;
  readonly engine?: string;
  readonly engineVersion?: string;
  readonly runnerProfile?: string;
  readonly runnerVersion?: string;
  readonly repositoryId?: string;
  readonly scmRef?: string;
  readonly dispatchStatus: DispatchStatus;
  readonly failureClass?: FailureClass;
  readonly qualityResult: QualityResult;
  readonly startedAt?: string;
  readonly completedAt?: string;
  readonly strategySnapshot: Readonly<Record<string, unknown>>;
  readonly inputProvenance: Readonly<Record<string, unknown>>;
  readonly providerNativeRef?: string;
  readonly evidenceIds: readonly string[];
  readonly errorMessage?: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly createdBy: string;
  readonly updatedBy: string;
};

export type AdapterExecutionRequest = {
  readonly dispatch: QualityDispatchRecord;
  readonly callbackToken: string;
  readonly baseUrl?: string;
  readonly credentialRef?: string;
  readonly assetRef?: string;
  readonly timeoutMs: number;
};

export type AdapterExecutionResult = {
  readonly dispatchStatus: DispatchStatus;
  readonly failureClass?: FailureClass;
  readonly qualitySignal: "pass" | "fail" | "unknown";
  readonly engine?: string;
  readonly engineVersion?: string;
  readonly runnerProfile?: string;
  readonly runnerVersion?: string;
  readonly providerNativeRef?: string;
  readonly summary: string;
  readonly diagnostics: Readonly<Record<string, unknown>>;
  readonly evidence: readonly AdapterEvidence[];
  readonly errorMessage?: string;
};

export type AdapterEvidence = {
  readonly title: string;
  readonly mediaType: string;
  readonly body: string;
  readonly classification?: string;
};

export type ExecutionAdapter = {
  readonly adapterId: string;
  readonly adapterVersion: string;
  execute(request: AdapterExecutionRequest): Promise<AdapterExecutionResult>;
  health(): Promise<{ readonly ok: boolean; readonly detail: string }>;
};
