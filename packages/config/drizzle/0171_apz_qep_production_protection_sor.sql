-- APZQEP AB-06-B: Production Authorisation SoR. Additive only.
-- Does not alter QXT, Baseline, APZPEN, or Application environment identity.

CREATE TABLE IF NOT EXISTS "qep_production_protection_authorisation" (
  "id" text PRIMARY KEY NOT NULL,
  "tenant_id" text NOT NULL,
  "application_id" text NOT NULL REFERENCES "qep_application"("id"),
  "application_environment_id" text NOT NULL REFERENCES "qep_application_environment"("id"),
  "activity" varchar(64) NOT NULL,
  "status" varchar(32) NOT NULL,
  "category_snapshot" varchar(32) NOT NULL,
  "granted_by" text NOT NULL,
  "granted_at" timestamp with time zone NOT NULL,
  "expires_at" timestamp with time zone NOT NULL,
  "note" text,
  "consumed_at" timestamp with time zone,
  "consumed_correlation_id" text,
  "consumed_plan_id" text,
  "consumed_test_execution_id" text,
  "revoked_by" text,
  "revoked_at" timestamp with time zone,
  "revoke_note" text,
  CONSTRAINT "qep_qppa_id_prefix_chk"
    CHECK ("id" LIKE 'qppa\_%' ESCAPE '\'),
  CONSTRAINT "qep_qppa_activity_chk"
    CHECK ("activity" IN ('quality_execution_plan_start')),
  CONSTRAINT "qep_qppa_status_chk"
    CHECK ("status" IN ('open', 'consumed', 'revoked', 'expired')),
  CONSTRAINT "qep_qppa_category_chk"
    CHECK ("category_snapshot" = 'production')
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_qppa_tenant_idx"
  ON "qep_production_protection_authorisation" ("tenant_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_qppa_application_idx"
  ON "qep_production_protection_authorisation" ("tenant_id", "application_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_qppa_env_open_idx"
  ON "qep_production_protection_authorisation" (
    "tenant_id",
    "application_id",
    "application_environment_id",
    "activity",
    "status",
    "granted_at"
  );
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "qep_production_protection_provenance" (
  "id" text PRIMARY KEY NOT NULL,
  "tenant_id" text NOT NULL,
  "authorisation_id" text NOT NULL REFERENCES "qep_production_protection_authorisation"("id"),
  "kind" varchar(32) NOT NULL,
  "at" timestamp with time zone NOT NULL,
  "actor_id" text NOT NULL,
  "correlation_id" text,
  "payload_json" jsonb NOT NULL,
  CONSTRAINT "qep_qppp_id_prefix_chk"
    CHECK ("id" LIKE 'qppp\_%' ESCAPE '\'),
  CONSTRAINT "qep_qppp_kind_chk"
    CHECK ("kind" IN ('granted', 'consult_denied', 'consumed', 'revoked', 'expired'))
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_qppp_tenant_idx"
  ON "qep_production_protection_provenance" ("tenant_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_qppp_authorisation_idx"
  ON "qep_production_protection_provenance" ("tenant_id", "authorisation_id");
