/**
 * APZ Quality Execution Toolchain — infrastructure dispatch records.
 * Not a customer Execution SoR. Customer history remains qep Test Execution.
 */
import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

export const qepQualityExecutionDispatch = pgTable(
  "qep_quality_execution_dispatch",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id").notNull(),
    applicationId: text("application_id").notNull(),
    planId: text("plan_id").notNull(),
    strategyGroupId: text("strategy_group_id").notNull(),
    testExecutionId: text("test_execution_id").notNull(),
    correlationId: text("correlation_id").notNull(),
    idempotencyKey: text("idempotency_key").notNull(),
    callbackTokenHash: text("callback_token_hash").notNull(),
    verificationCapability: varchar("verification_capability", {
      length: 64,
    }).notNull(),
    executionSurface: varchar("execution_surface", { length: 32 }),
    infrastructureTargetType: varchar("infrastructure_target_type", {
      length: 32,
    }).notNull(),
    infrastructureTargetId: text("infrastructure_target_id"),
    environmentId: text("environment_id"),
    providerId: varchar("provider_id", { length: 64 }).notNull(),
    adapterId: varchar("adapter_id", { length: 64 }).notNull(),
    adapterVersion: varchar("adapter_version", { length: 32 }).notNull(),
    engine: varchar("engine", { length: 64 }),
    engineVersion: varchar("engine_version", { length: 128 }),
    runnerProfile: varchar("runner_profile", { length: 64 }),
    runnerVersion: varchar("runner_version", { length: 128 }),
    repositoryId: text("repository_id"),
    scmRef: text("scm_ref"),
    dispatchStatus: varchar("dispatch_status", { length: 32 }).notNull(),
    failureClass: varchar("failure_class", { length: 64 }),
    qualityResult: varchar("quality_result", { length: 32 })
      .notNull()
      .default("not_run"),
    startedAt: timestamp("started_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    strategySnapshotJson: jsonb("strategy_snapshot_json")
      .$type<Record<string, unknown>>()
      .notNull(),
    inputProvenanceJson: jsonb("input_provenance_json")
      .$type<Record<string, unknown>>()
      .notNull(),
    providerNativeRef: text("provider_native_ref"),
    evidenceIdsJson: jsonb("evidence_ids_json").$type<string[]>().notNull(),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
    createdBy: text("created_by").notNull(),
    updatedBy: text("updated_by").notNull(),
  },
  (t) => ({
    idemUidx: uniqueIndex("qep_quality_execution_dispatch_idem_uidx").on(
      t.tenantId,
      t.idempotencyKey,
    ),
    corrIdx: index("qep_quality_execution_dispatch_corr_idx").on(
      t.tenantId,
      t.correlationId,
    ),
    planIdx: index("qep_quality_execution_dispatch_plan_idx").on(t.tenantId, t.planId),
    teIdx: index("qep_quality_execution_dispatch_te_idx").on(
      t.tenantId,
      t.testExecutionId,
    ),
    appIdx: index("qep_quality_execution_dispatch_app_idx").on(
      t.tenantId,
      t.applicationId,
    ),
  }),
);

export const qepQualityExecutionSchema = {
  qepQualityExecutionDispatch,
};
