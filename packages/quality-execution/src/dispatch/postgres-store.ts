import { qepQualityExecutionDispatch, type DatabaseExecutor } from "@apzhub/config";
import { and, eq } from "drizzle-orm";

import type { DispatchStatus, FailureClass, QualityResult } from "../domain/failure";
import type {
  ExecutionSurface,
  InfrastructureTargetType,
  VerificationCapability,
} from "@apzhub/qep-test-management/domain";
import type { QualityDispatchRecord, ResolvedProviderId } from "../domain/types";
import type { QualityDispatchStore } from "./store";

function mapRow(
  row: typeof qepQualityExecutionDispatch.$inferSelect,
): QualityDispatchRecord {
  return {
    id: row.id,
    tenantId: row.tenantId,
    applicationId: row.applicationId,
    planId: row.planId,
    strategyGroupId: row.strategyGroupId,
    testExecutionId: row.testExecutionId,
    correlationId: row.correlationId,
    idempotencyKey: row.idempotencyKey,
    callbackTokenHash: row.callbackTokenHash,
    verificationCapability: row.verificationCapability as VerificationCapability,
    ...(row.executionSurface
      ? { executionSurface: row.executionSurface as ExecutionSurface }
      : {}),
    infrastructureTargetType: row.infrastructureTargetType as InfrastructureTargetType,
    ...(row.infrastructureTargetId
      ? { infrastructureTargetId: row.infrastructureTargetId }
      : {}),
    ...(row.environmentId ? { environmentId: row.environmentId } : {}),
    providerId: row.providerId as ResolvedProviderId,
    adapterId: row.adapterId,
    adapterVersion: row.adapterVersion,
    ...(row.engine ? { engine: row.engine } : {}),
    ...(row.engineVersion ? { engineVersion: row.engineVersion } : {}),
    ...(row.runnerProfile ? { runnerProfile: row.runnerProfile } : {}),
    ...(row.runnerVersion ? { runnerVersion: row.runnerVersion } : {}),
    ...(row.repositoryId ? { repositoryId: row.repositoryId } : {}),
    ...(row.scmRef ? { scmRef: row.scmRef } : {}),
    dispatchStatus: row.dispatchStatus as DispatchStatus,
    ...(row.failureClass ? { failureClass: row.failureClass as FailureClass } : {}),
    qualityResult: row.qualityResult as QualityResult,
    ...(row.startedAt ? { startedAt: row.startedAt.toISOString() } : {}),
    ...(row.completedAt ? { completedAt: row.completedAt.toISOString() } : {}),
    strategySnapshot: row.strategySnapshotJson,
    inputProvenance: row.inputProvenanceJson,
    ...(row.providerNativeRef ? { providerNativeRef: row.providerNativeRef } : {}),
    evidenceIds: row.evidenceIdsJson ?? [],
    ...(row.errorMessage ? { errorMessage: row.errorMessage } : {}),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    createdBy: row.createdBy,
    updatedBy: row.updatedBy,
  };
}

export function createPostgresDispatchStore(
  db: DatabaseExecutor,
): QualityDispatchStore {
  return {
    async create(row) {
      const existing = await this.getByIdempotency(row.tenantId, row.idempotencyKey);
      if (existing) return existing;
      await db.insert(qepQualityExecutionDispatch).values({
        id: row.id,
        tenantId: row.tenantId,
        applicationId: row.applicationId,
        planId: row.planId,
        strategyGroupId: row.strategyGroupId,
        testExecutionId: row.testExecutionId,
        correlationId: row.correlationId,
        idempotencyKey: row.idempotencyKey,
        callbackTokenHash: row.callbackTokenHash,
        verificationCapability: row.verificationCapability,
        executionSurface: row.executionSurface ?? null,
        infrastructureTargetType: row.infrastructureTargetType,
        infrastructureTargetId: row.infrastructureTargetId ?? null,
        environmentId: row.environmentId ?? null,
        providerId: row.providerId,
        adapterId: row.adapterId,
        adapterVersion: row.adapterVersion,
        engine: row.engine ?? null,
        engineVersion: row.engineVersion ?? null,
        runnerProfile: row.runnerProfile ?? null,
        runnerVersion: row.runnerVersion ?? null,
        repositoryId: row.repositoryId ?? null,
        scmRef: row.scmRef ?? null,
        dispatchStatus: row.dispatchStatus,
        failureClass: row.failureClass ?? null,
        qualityResult: row.qualityResult,
        startedAt: row.startedAt ? new Date(row.startedAt) : null,
        completedAt: row.completedAt ? new Date(row.completedAt) : null,
        strategySnapshotJson: { ...row.strategySnapshot },
        inputProvenanceJson: { ...row.inputProvenance },
        providerNativeRef: row.providerNativeRef ?? null,
        evidenceIdsJson: [...row.evidenceIds],
        errorMessage: row.errorMessage ?? null,
        createdAt: new Date(row.createdAt),
        updatedAt: new Date(row.updatedAt),
        createdBy: row.createdBy,
        updatedBy: row.updatedBy,
      });
      return row;
    },
    async getByIdempotency(tenantId, idempotencyKey) {
      const [row] = await db
        .select()
        .from(qepQualityExecutionDispatch)
        .where(
          and(
            eq(qepQualityExecutionDispatch.tenantId, tenantId),
            eq(qepQualityExecutionDispatch.idempotencyKey, idempotencyKey),
          ),
        )
        .limit(1);
      return row ? mapRow(row) : undefined;
    },
    async getById(tenantId, dispatchId) {
      const [row] = await db
        .select()
        .from(qepQualityExecutionDispatch)
        .where(
          and(
            eq(qepQualityExecutionDispatch.tenantId, tenantId),
            eq(qepQualityExecutionDispatch.id, dispatchId),
          ),
        )
        .limit(1);
      return row ? mapRow(row) : undefined;
    },
    async listByPlan(tenantId, planId) {
      const rows = await db
        .select()
        .from(qepQualityExecutionDispatch)
        .where(
          and(
            eq(qepQualityExecutionDispatch.tenantId, tenantId),
            eq(qepQualityExecutionDispatch.planId, planId),
          ),
        );
      return rows.map(mapRow);
    },
    async listByExecution(tenantId, testExecutionId) {
      const rows = await db
        .select()
        .from(qepQualityExecutionDispatch)
        .where(
          and(
            eq(qepQualityExecutionDispatch.tenantId, tenantId),
            eq(qepQualityExecutionDispatch.testExecutionId, testExecutionId),
          ),
        );
      return rows.map(mapRow);
    },
    async listByCorrelation(tenantId, correlationId) {
      const rows = await db
        .select()
        .from(qepQualityExecutionDispatch)
        .where(
          and(
            eq(qepQualityExecutionDispatch.tenantId, tenantId),
            eq(qepQualityExecutionDispatch.correlationId, correlationId),
          ),
        );
      return rows.map(mapRow);
    },
    async update(tenantId, dispatchId, patch) {
      const current = await this.getById(tenantId, dispatchId);
      if (!current) throw new Error("dispatch.not_found");
      const merged: QualityDispatchRecord = {
        ...current,
        ...patch,
        id: current.id,
        tenantId: current.tenantId,
        applicationId: current.applicationId,
        planId: current.planId,
        testExecutionId: current.testExecutionId,
        updatedAt: patch.updatedAt ?? new Date().toISOString(),
      };
      await db
        .update(qepQualityExecutionDispatch)
        .set({
          dispatchStatus: merged.dispatchStatus,
          failureClass: merged.failureClass ?? null,
          qualityResult: merged.qualityResult,
          engine: merged.engine ?? null,
          engineVersion: merged.engineVersion ?? null,
          runnerProfile: merged.runnerProfile ?? null,
          runnerVersion: merged.runnerVersion ?? null,
          repositoryId: merged.repositoryId ?? null,
          scmRef: merged.scmRef ?? null,
          startedAt: merged.startedAt ? new Date(merged.startedAt) : null,
          completedAt: merged.completedAt ? new Date(merged.completedAt) : null,
          providerNativeRef: merged.providerNativeRef ?? null,
          evidenceIdsJson: [...merged.evidenceIds],
          errorMessage: merged.errorMessage ?? null,
          updatedAt: new Date(merged.updatedAt),
          updatedBy: merged.updatedBy,
        })
        .where(
          and(
            eq(qepQualityExecutionDispatch.tenantId, tenantId),
            eq(qepQualityExecutionDispatch.id, dispatchId),
          ),
        );
      return merged;
    },
  };
}
