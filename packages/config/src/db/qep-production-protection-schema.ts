/**
 * APZQEP AB-06-B — Production Authorisation SoR.
 * Owns human Production-affecting quality-execution plan-start grants.
 * Does not store Baseline authority, QXT dispatch, or APZPEN RoE.
 */
import { sql } from "drizzle-orm";
import {
  check,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

import { qepApplication, qepApplicationEnvironment } from "./qep-applications-schema";

export const qepProductionProtectionAuthorisation = pgTable(
  "qep_production_protection_authorisation",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id").notNull(),
    applicationId: text("application_id")
      .notNull()
      .references(() => qepApplication.id),
    applicationEnvironmentId: text("application_environment_id")
      .notNull()
      .references(() => qepApplicationEnvironment.id),
    activity: varchar("activity", { length: 64 }).notNull(),
    status: varchar("status", { length: 32 }).notNull(),
    categorySnapshot: varchar("category_snapshot", { length: 32 }).notNull(),
    grantedBy: text("granted_by").notNull(),
    grantedAt: timestamp("granted_at", { withTimezone: true }).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    note: text("note"),
    consumedAt: timestamp("consumed_at", { withTimezone: true }),
    consumedCorrelationId: text("consumed_correlation_id"),
    consumedPlanId: text("consumed_plan_id"),
    consumedTestExecutionId: text("consumed_test_execution_id"),
    revokedBy: text("revoked_by"),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    revokeNote: text("revoke_note"),
  },
  (table) => [
    index("qep_qppa_tenant_idx").on(table.tenantId),
    index("qep_qppa_application_idx").on(table.tenantId, table.applicationId),
    index("qep_qppa_env_open_idx").on(
      table.tenantId,
      table.applicationId,
      table.applicationEnvironmentId,
      table.activity,
      table.status,
      table.grantedAt,
    ),
    check("qep_qppa_id_prefix_chk", sql`${table.id} like 'qppa\_%' escape '\'`),
    check(
      "qep_qppa_activity_chk",
      sql`${table.activity} in ('quality_execution_plan_start')`,
    ),
    check(
      "qep_qppa_status_chk",
      sql`${table.status} in ('open', 'consumed', 'revoked', 'expired')`,
    ),
    check("qep_qppa_category_chk", sql`${table.categorySnapshot} = 'production'`),
  ],
);

export const qepProductionProtectionProvenance = pgTable(
  "qep_production_protection_provenance",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id").notNull(),
    authorisationId: text("authorisation_id")
      .notNull()
      .references(() => qepProductionProtectionAuthorisation.id),
    kind: varchar("kind", { length: 32 }).notNull(),
    at: timestamp("at", { withTimezone: true }).notNull(),
    actorId: text("actor_id").notNull(),
    correlationId: text("correlation_id"),
    payloadJson: jsonb("payload_json").$type<Record<string, unknown>>().notNull(),
  },
  (table) => [
    index("qep_qppp_tenant_idx").on(table.tenantId),
    index("qep_qppp_authorisation_idx").on(table.tenantId, table.authorisationId),
    check("qep_qppp_id_prefix_chk", sql`${table.id} like 'qppp\_%' escape '\'`),
    check(
      "qep_qppp_kind_chk",
      sql`${table.kind} in ('granted', 'consult_denied', 'consumed', 'revoked', 'expired')`,
    ),
  ],
);

export const qepProductionProtectionSchema = {
  qepProductionProtectionAuthorisation,
  qepProductionProtectionProvenance,
};
