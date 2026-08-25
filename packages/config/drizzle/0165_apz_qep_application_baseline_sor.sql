-- APZQEP AB-FND-02: Application Baseline authority SoR. Additive only.
-- Does not store document bodies. Does not alter qep_application identity columns.

CREATE TABLE IF NOT EXISTS "qep_application_baseline_version" (
  "id" text PRIMARY KEY NOT NULL,
  "tenant_id" text NOT NULL,
  "application_id" text NOT NULL REFERENCES "qep_application"("id"),
  "status" varchar(32) NOT NULL,
  "current" boolean NOT NULL DEFAULT false,
  "documentation_set_id" text,
  "created_at" timestamp with time zone NOT NULL,
  "created_by" text NOT NULL,
  "accepted_at" timestamp with time zone,
  "accepted_by" text,
  "superseded_at" timestamp with time zone,
  CONSTRAINT "qep_abl_version_id_prefix_chk"
    CHECK ("id" LIKE 'abl\_%' ESCAPE '\' AND "id" NOT LIKE 'rbl\_%' ESCAPE '\'),
  CONSTRAINT "qep_abl_version_status_chk"
    CHECK ("status" IN ('draft', 'accepted', 'superseded')),
  CONSTRAINT "qep_abl_version_current_accepted_chk"
    CHECK ("current" = false OR "status" = 'accepted')
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_abl_version_tenant_idx"
  ON "qep_application_baseline_version" ("tenant_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_abl_version_application_idx"
  ON "qep_application_baseline_version" ("tenant_id", "application_id");
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "qep_abl_version_current_uidx"
  ON "qep_application_baseline_version" ("tenant_id", "application_id")
  WHERE "current" = true;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "qep_application_baseline_facet" (
  "id" text PRIMARY KEY NOT NULL,
  "tenant_id" text NOT NULL,
  "application_id" text NOT NULL REFERENCES "qep_application"("id"),
  "baseline_version_id" text NOT NULL REFERENCES "qep_application_baseline_version"("id"),
  "facet" varchar(32) NOT NULL,
  "authority" varchar(32) NOT NULL,
  "condition" varchar(32),
  "provenance_json" jsonb NOT NULL,
  "payload_json" jsonb NOT NULL,
  CONSTRAINT "qep_abl_facet_id_chk"
    CHECK ("facet" IN ('intent', 'documentation', 'source_context', 'environments', 'quality_context')),
  CONSTRAINT "qep_abl_facet_authority_chk"
    CHECK ("authority" IN ('missing', 'known', 'provisional', 'accepted')),
  CONSTRAINT "qep_abl_facet_condition_chk"
    CHECK (
      "condition" IS NULL
      OR "condition" IN ('complete', 'partial', 'fragmented', 'outdated', 'conflicting', 'absent')
    )
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "qep_abl_facet_version_facet_uidx"
  ON "qep_application_baseline_facet" ("baseline_version_id", "facet");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_abl_facet_tenant_idx"
  ON "qep_application_baseline_facet" ("tenant_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_abl_facet_application_idx"
  ON "qep_application_baseline_facet" ("tenant_id", "application_id");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "qep_documentation_item" (
  "id" text PRIMARY KEY NOT NULL,
  "tenant_id" text NOT NULL,
  "application_id" text NOT NULL REFERENCES "qep_application"("id"),
  "kind" text NOT NULL,
  "locator_kind" varchar(32) NOT NULL,
  "locator_json" jsonb NOT NULL,
  "authority" varchar(32) NOT NULL,
  "condition" varchar(32),
  "provenance_json" jsonb NOT NULL,
  "claims" text,
  "origin" text,
  "supersedes_item_id" text,
  "current" boolean NOT NULL DEFAULT true,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL,
  "created_by" text NOT NULL,
  "updated_by" text NOT NULL,
  CONSTRAINT "qep_adi_id_prefix_chk" CHECK ("id" LIKE 'adi\_%' ESCAPE '\'),
  CONSTRAINT "qep_adi_locator_kind_chk"
    CHECK ("locator_kind" IN ('platform_document', 'external_reference', 'source_discovered')),
  CONSTRAINT "qep_adi_authority_chk"
    CHECK ("authority" IN ('missing', 'known', 'provisional', 'accepted')),
  CONSTRAINT "qep_adi_condition_chk"
    CHECK (
      "condition" IS NULL
      OR "condition" IN ('complete', 'partial', 'fragmented', 'outdated', 'conflicting', 'absent')
    ),
  CONSTRAINT "qep_adi_locator_no_live_follow_chk"
    CHECK (NOT ("locator_json" ? 'currentVersionId'))
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_adi_tenant_idx" ON "qep_documentation_item" ("tenant_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_adi_application_idx"
  ON "qep_documentation_item" ("tenant_id", "application_id");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "qep_documentation_set" (
  "id" text PRIMARY KEY NOT NULL,
  "tenant_id" text NOT NULL,
  "application_id" text NOT NULL REFERENCES "qep_application"("id"),
  "baseline_version_id" text NOT NULL REFERENCES "qep_application_baseline_version"("id"),
  "condition" varchar(32),
  "created_at" timestamp with time zone NOT NULL,
  "created_by" text NOT NULL,
  CONSTRAINT "qep_ads_id_prefix_chk" CHECK ("id" LIKE 'ads\_%' ESCAPE '\'),
  CONSTRAINT "qep_ads_condition_chk"
    CHECK (
      "condition" IS NULL
      OR "condition" IN ('complete', 'partial', 'fragmented', 'outdated', 'conflicting', 'absent')
    )
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "qep_ads_version_uidx"
  ON "qep_documentation_set" ("baseline_version_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_ads_tenant_idx" ON "qep_documentation_set" ("tenant_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_ads_application_idx"
  ON "qep_documentation_set" ("tenant_id", "application_id");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "qep_documentation_set_member" (
  "id" text PRIMARY KEY NOT NULL,
  "tenant_id" text NOT NULL,
  "application_id" text NOT NULL REFERENCES "qep_application"("id"),
  "documentation_set_id" text NOT NULL REFERENCES "qep_documentation_set"("id"),
  "item_id" text NOT NULL REFERENCES "qep_documentation_item"("id"),
  "locator_kind" varchar(32) NOT NULL,
  "locator_json" jsonb NOT NULL,
  "revision_identity" text NOT NULL,
  "integrity_algorithm" varchar(32),
  "integrity_hex" text,
  "pinned_at" timestamp with time zone NOT NULL,
  CONSTRAINT "qep_adm_locator_no_live_follow_chk"
    CHECK (NOT ("locator_json" ? 'currentVersionId')),
  CONSTRAINT "qep_adm_revision_chk" CHECK (char_length("revision_identity") > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "qep_adm_set_item_uidx"
  ON "qep_documentation_set_member" ("documentation_set_id", "item_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_adm_tenant_idx" ON "qep_documentation_set_member" ("tenant_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_adm_set_idx" ON "qep_documentation_set_member" ("documentation_set_id");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "qep_documentation_conflict" (
  "id" text PRIMARY KEY NOT NULL,
  "tenant_id" text NOT NULL,
  "application_id" text NOT NULL REFERENCES "qep_application"("id"),
  "item_id_a" text NOT NULL REFERENCES "qep_documentation_item"("id"),
  "item_id_b" text NOT NULL REFERENCES "qep_documentation_item"("id"),
  "assessment" text NOT NULL,
  "provenance_json" jsonb NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "created_by" text NOT NULL,
  CONSTRAINT "qep_adc_id_prefix_chk" CHECK ("id" LIKE 'adc\_%' ESCAPE '\'),
  CONSTRAINT "qep_adc_two_items_chk" CHECK ("item_id_a" <> "item_id_b")
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_adc_tenant_idx" ON "qep_documentation_conflict" ("tenant_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "qep_adc_application_idx"
  ON "qep_documentation_conflict" ("tenant_id", "application_id");
--> statement-breakpoint
CREATE OR REPLACE FUNCTION qep_abl_assert_version_identity_immutable()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.tenant_id IS DISTINCT FROM OLD.tenant_id
     OR NEW.application_id IS DISTINCT FROM OLD.application_id
     OR NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'application_baseline.identity.immutable';
  END IF;
  IF OLD.status IN ('accepted', 'superseded') THEN
    IF NEW.documentation_set_id IS DISTINCT FROM OLD.documentation_set_id
       OR NEW.created_at IS DISTINCT FROM OLD.created_at
       OR NEW.created_by IS DISTINCT FROM OLD.created_by
       OR NEW.accepted_at IS DISTINCT FROM OLD.accepted_at
       OR NEW.accepted_by IS DISTINCT FROM OLD.accepted_by THEN
      RAISE EXCEPTION 'application_baseline.version.frozen';
    END IF;
    IF NEW.status = 'draft' THEN
      RAISE EXCEPTION 'application_baseline.version.frozen';
    END IF;
    IF OLD.status = 'superseded' AND NEW.status IS DISTINCT FROM OLD.status THEN
      RAISE EXCEPTION 'application_baseline.version.frozen';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
DROP TRIGGER IF EXISTS qep_abl_version_identity_immutable ON "qep_application_baseline_version";
--> statement-breakpoint
CREATE TRIGGER qep_abl_version_identity_immutable
  BEFORE UPDATE ON "qep_application_baseline_version"
  FOR EACH ROW
  EXECUTE FUNCTION qep_abl_assert_version_identity_immutable();
--> statement-breakpoint
CREATE OR REPLACE FUNCTION qep_abl_assert_facet_mutable()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_status text;
BEGIN
  SELECT status INTO v_status
  FROM qep_application_baseline_version
  WHERE id = COALESCE(NEW.baseline_version_id, OLD.baseline_version_id);
  IF v_status IN ('accepted', 'superseded') THEN
    RAISE EXCEPTION 'application_baseline.version.frozen';
  END IF;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
DROP TRIGGER IF EXISTS qep_abl_facet_mutable ON "qep_application_baseline_facet";
--> statement-breakpoint
CREATE TRIGGER qep_abl_facet_mutable
  BEFORE UPDATE OR DELETE ON "qep_application_baseline_facet"
  FOR EACH ROW
  EXECUTE FUNCTION qep_abl_assert_facet_mutable();
--> statement-breakpoint
CREATE OR REPLACE FUNCTION qep_abl_assert_membership_mutable()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_status text;
  v_set_id text;
BEGIN
  v_set_id := COALESCE(NEW.documentation_set_id, OLD.documentation_set_id);
  SELECT v.status INTO v_status
  FROM qep_documentation_set s
  JOIN qep_application_baseline_version v ON v.id = s.baseline_version_id
  WHERE s.id = v_set_id;
  IF v_status IN ('accepted', 'superseded') THEN
    RAISE EXCEPTION 'application_baseline.membership.immutable_after_accept';
  END IF;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
DROP TRIGGER IF EXISTS qep_abl_membership_mutable ON "qep_documentation_set_member";
--> statement-breakpoint
CREATE TRIGGER qep_abl_membership_mutable
  BEFORE INSERT OR UPDATE OR DELETE ON "qep_documentation_set_member"
  FOR EACH ROW
  EXECUTE FUNCTION qep_abl_assert_membership_mutable();
