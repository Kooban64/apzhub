-- APZQEP AB-02.3-A: Documentation Observation SoR. Insert-only historical records.
CREATE TABLE IF NOT EXISTS "qep_documentation_observation" (
  "id" text PRIMARY KEY NOT NULL,
  "tenant_id" text NOT NULL,
  "application_id" text NOT NULL REFERENCES "qep_application"("id"),
  "scope" varchar(32) NOT NULL,
  "statement" text NOT NULL,
  "cause" varchar(32) NOT NULL,
  "provenance_kind" varchar(32) NOT NULL,
  "provenance_json" jsonb NOT NULL,
  "recorded_at" timestamp with time zone NOT NULL,
  "evidence_json" jsonb NOT NULL,
  "pin_revision_identity" text,
  "pin_locator_json" jsonb,
  "pin_integrity_algorithm" varchar(32),
  "pin_integrity_hex" text,
  "documentation_set_id" text REFERENCES "qep_documentation_set"("id"),
  "supersedes_observation_id" text,
  "created_at" timestamp with time zone NOT NULL,
  "created_by" text NOT NULL,
  CONSTRAINT "qep_ado_id_prefix_chk" CHECK ("id" LIKE 'ado\_%' ESCAPE '\'),
  CONSTRAINT "qep_ado_scope_chk" CHECK ("scope" IN ('item', 'kind_group', 'set', 'facet')),
  CONSTRAINT "qep_ado_cause_chk" CHECK ("cause" IN ('deterministic_rule', 'heuristic', 'ai_proposal', 'human')),
  CONSTRAINT "qep_ado_provenance_chk" CHECK ("provenance_kind" IN ('USER-PROVIDED', 'OBSERVED', 'INFERRED', 'AI-PROPOSED')),
  CONSTRAINT "qep_ado_statement_chk" CHECK (char_length("statement") > 0),
  CONSTRAINT "qep_ado_locator_no_live_follow_chk" CHECK (
    "pin_locator_json" IS NULL OR NOT ("pin_locator_json" ? 'currentVersionId')
  )
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_ado_tenant_idx" ON "qep_documentation_observation" ("tenant_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_ado_application_idx"
  ON "qep_documentation_observation" ("tenant_id", "application_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_ado_pin_idx"
  ON "qep_documentation_observation" ("tenant_id", "pin_revision_identity");
--> statement-breakpoint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'qep_ado_supersedes_fk'
  ) THEN
    ALTER TABLE "qep_documentation_observation"
      ADD CONSTRAINT "qep_ado_supersedes_fk"
      FOREIGN KEY ("supersedes_observation_id")
      REFERENCES "qep_documentation_observation"("id");
  END IF;
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION qep_ado_assert_immutable()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'application_baseline.observation.immutable';
END;
$$;
--> statement-breakpoint
DROP TRIGGER IF EXISTS qep_ado_immutable ON "qep_documentation_observation";
--> statement-breakpoint
CREATE TRIGGER qep_ado_immutable
  BEFORE UPDATE OR DELETE ON "qep_documentation_observation"
  FOR EACH ROW
  EXECUTE FUNCTION qep_ado_assert_immutable();
