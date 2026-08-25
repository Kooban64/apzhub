import {
  getDatabaseExecutor,
  qepProductionProtectionAuthorisation,
  qepProductionProtectionProvenance,
  type DatabaseExecutor,
} from "@apzhub/config";
import { and, asc, desc, eq } from "drizzle-orm";

import { productionProtectionError } from "../../errors";
import { asProductionAuthorisationId } from "../../identifiers";
import type {
  ProductionAuthorisation,
  ProductionAuthorisationProvenance,
} from "../../models";
import type {
  ProductionAuthorisationActivity,
  ProductionAuthorisationProvenanceKind,
  ProductionAuthorisationStatus,
} from "../../vocabulary";
import type { ProductionProtectionRepository } from "../../application/ports";

function toAuthorisation(
  row: typeof qepProductionProtectionAuthorisation.$inferSelect,
): ProductionAuthorisation {
  return {
    id: asProductionAuthorisationId(row.id),
    tenantId: row.tenantId,
    applicationId: row.applicationId,
    applicationEnvironmentId: row.applicationEnvironmentId,
    activity: row.activity as ProductionAuthorisationActivity,
    status: row.status as ProductionAuthorisationStatus,
    categorySnapshot: "production",
    grantedBy: row.grantedBy,
    grantedAt: row.grantedAt.toISOString(),
    expiresAt: row.expiresAt.toISOString(),
    ...(row.note ? { note: row.note } : {}),
    ...(row.consumedAt ? { consumedAt: row.consumedAt.toISOString() } : {}),
    ...(row.consumedCorrelationId
      ? { consumedCorrelationId: row.consumedCorrelationId }
      : {}),
    ...(row.consumedPlanId ? { consumedPlanId: row.consumedPlanId } : {}),
    ...(row.consumedTestExecutionId
      ? { consumedTestExecutionId: row.consumedTestExecutionId }
      : {}),
    ...(row.revokedBy ? { revokedBy: row.revokedBy } : {}),
    ...(row.revokedAt ? { revokedAt: row.revokedAt.toISOString() } : {}),
    ...(row.revokeNote ? { revokeNote: row.revokeNote } : {}),
  };
}

function toProvenance(
  row: typeof qepProductionProtectionProvenance.$inferSelect,
): ProductionAuthorisationProvenance {
  return {
    id: row.id,
    tenantId: row.tenantId,
    authorisationId: asProductionAuthorisationId(row.authorisationId),
    kind: row.kind as ProductionAuthorisationProvenanceKind,
    at: row.at.toISOString(),
    actorId: row.actorId,
    ...(row.correlationId ? { correlationId: row.correlationId } : {}),
    payload: (row.payloadJson ?? {}) as Readonly<Record<string, unknown>>,
  };
}

export function createPostgresProductionProtectionRepository(
  db: DatabaseExecutor,
): ProductionProtectionRepository {
  const exec = () => getDatabaseExecutor(db);

  return {
    async get(tenantId, authorisationId) {
      const [row] = await exec()
        .select()
        .from(qepProductionProtectionAuthorisation)
        .where(
          and(
            eq(qepProductionProtectionAuthorisation.tenantId, tenantId),
            eq(qepProductionProtectionAuthorisation.id, authorisationId),
          ),
        )
        .limit(1);
      return row ? toAuthorisation(row) : undefined;
    },
    async listByApplication(tenantId, applicationId) {
      const rows = await exec()
        .select()
        .from(qepProductionProtectionAuthorisation)
        .where(
          and(
            eq(qepProductionProtectionAuthorisation.tenantId, tenantId),
            eq(qepProductionProtectionAuthorisation.applicationId, applicationId),
          ),
        )
        .orderBy(desc(qepProductionProtectionAuthorisation.grantedAt));
      return rows.map(toAuthorisation);
    },
    async listOpenForEnvironment(input) {
      const rows = await exec()
        .select()
        .from(qepProductionProtectionAuthorisation)
        .where(
          and(
            eq(qepProductionProtectionAuthorisation.tenantId, input.tenantId),
            eq(qepProductionProtectionAuthorisation.applicationId, input.applicationId),
            eq(
              qepProductionProtectionAuthorisation.applicationEnvironmentId,
              input.applicationEnvironmentId,
            ),
            eq(qepProductionProtectionAuthorisation.activity, input.activity),
            eq(qepProductionProtectionAuthorisation.status, "open"),
          ),
        )
        .orderBy(asc(qepProductionProtectionAuthorisation.grantedAt));
      return rows.map(toAuthorisation);
    },
    async save(authorisation) {
      const existing = await this.get(authorisation.tenantId, authorisation.id);
      if (existing && existing.status !== "open" && authorisation.status === "open") {
        throw productionProtectionError("production_protection.not_open");
      }
      const values = {
        id: authorisation.id,
        tenantId: authorisation.tenantId,
        applicationId: authorisation.applicationId,
        applicationEnvironmentId: authorisation.applicationEnvironmentId,
        activity: authorisation.activity,
        status: authorisation.status,
        categorySnapshot: authorisation.categorySnapshot,
        grantedBy: authorisation.grantedBy,
        grantedAt: new Date(authorisation.grantedAt),
        expiresAt: new Date(authorisation.expiresAt),
        note: authorisation.note ?? null,
        consumedAt: authorisation.consumedAt
          ? new Date(authorisation.consumedAt)
          : null,
        consumedCorrelationId: authorisation.consumedCorrelationId ?? null,
        consumedPlanId: authorisation.consumedPlanId ?? null,
        consumedTestExecutionId: authorisation.consumedTestExecutionId ?? null,
        revokedBy: authorisation.revokedBy ?? null,
        revokedAt: authorisation.revokedAt ? new Date(authorisation.revokedAt) : null,
        revokeNote: authorisation.revokeNote ?? null,
      };
      if (!existing) {
        await exec().insert(qepProductionProtectionAuthorisation).values(values);
        return;
      }
      await exec()
        .update(qepProductionProtectionAuthorisation)
        .set(values)
        .where(
          and(
            eq(qepProductionProtectionAuthorisation.tenantId, authorisation.tenantId),
            eq(qepProductionProtectionAuthorisation.id, authorisation.id),
          ),
        );
    },
    async appendProvenance(record) {
      await exec()
        .insert(qepProductionProtectionProvenance)
        .values({
          id: record.id,
          tenantId: record.tenantId,
          authorisationId: record.authorisationId,
          kind: record.kind,
          at: new Date(record.at),
          actorId: record.actorId,
          correlationId: record.correlationId ?? null,
          payloadJson: { ...record.payload },
        });
    },
    async listProvenance(tenantId, authorisationId) {
      const rows = await exec()
        .select()
        .from(qepProductionProtectionProvenance)
        .where(
          and(
            eq(qepProductionProtectionProvenance.tenantId, tenantId),
            eq(qepProductionProtectionProvenance.authorisationId, authorisationId),
          ),
        )
        .orderBy(asc(qepProductionProtectionProvenance.at));
      return rows.map(toProvenance);
    },
  };
}
