-- APZ Quality Execution Toolchain v1 (QXT-004/005/006/025).
-- Additive catalogue + infrastructure dispatch SoR (NOT a customer Execution SoR).

ALTER TABLE "qep_test_plan_strategy_group"
  DROP CONSTRAINT IF EXISTS "qep_test_plan_strategy_infra_type_chk";
--> statement-breakpoint
ALTER TABLE "qep_test_plan_strategy_group"
  ADD CONSTRAINT "qep_test_plan_strategy_infra_type_chk"
  CHECK (
    "infrastructure_target_type" IS NULL
    OR "infrastructure_target_type" IN (
      'ci_pipeline',
      'managed_runner',
      'apzpen',
      'remote_host'
    )
  );
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "qep_quality_execution_dispatch" (
  "id" text PRIMARY KEY NOT NULL,
  "tenant_id" text NOT NULL,
  "application_id" text NOT NULL,
  "plan_id" text NOT NULL,
  "strategy_group_id" text NOT NULL,
  "test_execution_id" text NOT NULL,
  "correlation_id" text NOT NULL,
  "idempotency_key" text NOT NULL,
  "callback_token_hash" text NOT NULL,
  "verification_capability" varchar(64) NOT NULL,
  "execution_surface" varchar(32),
  "infrastructure_target_type" varchar(32) NOT NULL,
  "infrastructure_target_id" text,
  "environment_id" text,
  "provider_id" varchar(64) NOT NULL,
  "adapter_id" varchar(64) NOT NULL,
  "adapter_version" varchar(32) NOT NULL,
  "engine" varchar(64),
  "engine_version" varchar(128),
  "runner_profile" varchar(64),
  "runner_version" varchar(128),
  "repository_id" text,
  "scm_ref" text,
  "dispatch_status" varchar(32) NOT NULL,
  "failure_class" varchar(64),
  "quality_result" varchar(32) NOT NULL DEFAULT 'not_run',
  "started_at" timestamp with time zone,
  "completed_at" timestamp with time zone,
  "strategy_snapshot_json" jsonb NOT NULL,
  "input_provenance_json" jsonb NOT NULL,
  "provider_native_ref" text,
  "evidence_ids_json" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "error_message" text,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL,
  "created_by" text NOT NULL,
  "updated_by" text NOT NULL,
  CONSTRAINT "qep_quality_execution_dispatch_idem_uidx"
    UNIQUE ("tenant_id", "idempotency_key"),
  CONSTRAINT "qep_quality_execution_dispatch_status_chk"
    CHECK (
      "dispatch_status" IN (
        'queued',
        'running',
        'completed',
        'failed',
        'timed_out',
        'cancelled',
        'rejected'
      )
    ),
  CONSTRAINT "qep_quality_execution_dispatch_target_chk"
    CHECK (
      "infrastructure_target_type" IN (
        'ci_pipeline',
        'managed_runner',
        'apzpen',
        'remote_host'
      )
    )
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_quality_execution_dispatch_corr_idx"
  ON "qep_quality_execution_dispatch" ("tenant_id", "correlation_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_quality_execution_dispatch_plan_idx"
  ON "qep_quality_execution_dispatch" ("tenant_id", "plan_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_quality_execution_dispatch_te_idx"
  ON "qep_quality_execution_dispatch" ("tenant_id", "test_execution_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_quality_execution_dispatch_app_idx"
  ON "qep_quality_execution_dispatch" ("tenant_id", "application_id");
