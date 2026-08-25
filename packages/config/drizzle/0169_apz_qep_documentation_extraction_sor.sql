-- APZQEP AB-02.3-B: Documentation Extraction / understanding SoR. Insert-only historical records.
CREATE TABLE IF NOT EXISTS "qep_documentation_extraction" (
  "id" text PRIMARY KEY NOT NULL,
  "tenant_id" text NOT NULL,
  "application_id" text NOT NULL REFERENCES "qep_application"("id"),
  "item_id" text NOT NULL REFERENCES "qep_documentation_item"("id"),
  "pin_revision_identity" text NOT NULL,
  "pin_locator_json" jsonb NOT NULL,
  "pin_integrity_algorithm" varchar(32),
  "pin_integrity_hex" text,
  "source_mime_type" varchar(128),
  "display_filename" text,
  "byte_length" integer,
  "method" varchar(32) NOT NULL,
  "understanding_state" varchar(64) NOT NULL,
  "extracted_at" timestamp with time zone NOT NULL,
  "artefact_json" jsonb,
  "artefact_digest_hex" text,
  "unavailability_reason" varchar(64),
  "supersedes_extraction_id" text,
  "provenance_json" jsonb NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "created_by" text NOT NULL,
  CONSTRAINT "qep_ade_id_prefix_chk" CHECK ("id" LIKE 'ade\_%' ESCAPE '\'),
  CONSTRAINT "qep_ade_method_chk" CHECK ("method" IN ('none', 'metadata_only', 'utf8_text', 'markdown', 'json', 'yaml')),
  CONSTRAINT "qep_ade_state_chk" CHECK ("understanding_state" IN (
    'registered_not_content_understood',
    'metadata_understood',
    'content_understood'
  )),
  CONSTRAINT "qep_ade_locator_no_live_follow_chk" CHECK (
    NOT ("pin_locator_json" ? 'currentVersionId')
  )
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_ade_tenant_idx" ON "qep_documentation_extraction" ("tenant_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_ade_application_idx"
  ON "qep_documentation_extraction" ("tenant_id", "application_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_ade_item_pin_idx"
  ON "qep_documentation_extraction" ("tenant_id", "item_id", "pin_revision_identity");
--> statement-breakpoint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'qep_ade_supersedes_fk'
  ) THEN
    ALTER TABLE "qep_documentation_extraction"
      ADD CONSTRAINT "qep_ade_supersedes_fk"
      FOREIGN KEY ("supersedes_extraction_id")
      REFERENCES "qep_documentation_extraction"("id");
  END IF;
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION qep_ade_assert_immutable()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'application_baseline.extraction.immutable';
END;
$$;
--> statement-breakpoint
DROP TRIGGER IF EXISTS qep_ade_immutable ON "qep_documentation_extraction";
--> statement-breakpoint
CREATE TRIGGER qep_ade_immutable
  BEFORE UPDATE OR DELETE ON "qep_documentation_extraction"
  FOR EACH ROW
  EXECUTE FUNCTION qep_ade_assert_immutable();
