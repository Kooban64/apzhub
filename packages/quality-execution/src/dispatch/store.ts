import { createHash, randomUUID } from "node:crypto";

import type { QualityDispatchRecord } from "../domain/types";

export type QualityDispatchStore = {
  create(row: QualityDispatchRecord): Promise<QualityDispatchRecord>;
  getByIdempotency(
    tenantId: string,
    idempotencyKey: string,
  ): Promise<QualityDispatchRecord | undefined>;
  getById(
    tenantId: string,
    dispatchId: string,
  ): Promise<QualityDispatchRecord | undefined>;
  listByPlan(
    tenantId: string,
    planId: string,
  ): Promise<readonly QualityDispatchRecord[]>;
  listByExecution(
    tenantId: string,
    testExecutionId: string,
  ): Promise<readonly QualityDispatchRecord[]>;
  listByCorrelation(
    tenantId: string,
    correlationId: string,
  ): Promise<readonly QualityDispatchRecord[]>;
  update(
    tenantId: string,
    dispatchId: string,
    patch: Partial<QualityDispatchRecord>,
  ): Promise<QualityDispatchRecord>;
};

export function hashCallbackToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function newCallbackToken(): string {
  return randomUUID();
}

export function createMemoryDispatchStore(): QualityDispatchStore {
  const rows = new Map<string, QualityDispatchRecord>();
  const idem = new Map<string, string>();

  return {
    async create(row) {
      const key = `${row.tenantId}:${row.idempotencyKey}`;
      const existingId = idem.get(key);
      if (existingId) {
        const existing = rows.get(existingId);
        if (existing) return existing;
      }
      rows.set(row.id, row);
      idem.set(key, row.id);
      return row;
    },
    async getByIdempotency(tenantId, idempotencyKey) {
      const id = idem.get(`${tenantId}:${idempotencyKey}`);
      return id ? rows.get(id) : undefined;
    },
    async getById(tenantId, dispatchId) {
      const row = rows.get(dispatchId);
      return row?.tenantId === tenantId ? row : undefined;
    },
    async listByPlan(tenantId, planId) {
      return [...rows.values()].filter(
        (row) => row.tenantId === tenantId && row.planId === planId,
      );
    },
    async listByExecution(tenantId, testExecutionId) {
      return [...rows.values()].filter(
        (row) => row.tenantId === tenantId && row.testExecutionId === testExecutionId,
      );
    },
    async listByCorrelation(tenantId, correlationId) {
      return [...rows.values()].filter(
        (row) => row.tenantId === tenantId && row.correlationId === correlationId,
      );
    },
    async update(tenantId, dispatchId, patch) {
      const current = rows.get(dispatchId);
      if (!current || current.tenantId !== tenantId) {
        throw new Error("dispatch.not_found");
      }
      const next: QualityDispatchRecord = {
        ...current,
        ...patch,
        id: current.id,
        tenantId: current.tenantId,
        applicationId: current.applicationId,
        planId: current.planId,
        testExecutionId: current.testExecutionId,
      };
      rows.set(dispatchId, next);
      return next;
    },
  };
}
