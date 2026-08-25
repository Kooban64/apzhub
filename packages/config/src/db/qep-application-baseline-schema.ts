/**
 * APZQEP AB-FND-02 — Application Baseline authority persistence.
 * Own SoR. References qep_application identity. Does not copy document bodies.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

import { qepApplication } from "./qep-applications-schema";

export type StoredProvenanceRecord = {
  readonly kind: string;
  readonly recordedAt: string;
  readonly actorId?: string;
  readonly actorKind?: string;
  readonly note?: string;
};

export type StoredFacetPayload = {
  readonly statement?: {
    readonly text: string;
    readonly provenance: readonly StoredProvenanceRecord[];
  };
  readonly documentationSetId?: string;
  readonly repositories?: ReadonlyArray<{
    readonly applicationRepositoryId?: string;
    readonly scmRepositoryId: string;
    readonly pin?: {
      readonly identity: string;
      readonly pinnedAt: string;
    };
  }>;
  readonly environments?: ReadonlyArray<{
    readonly applicationEnvironmentId: string;
    readonly category: string;
    readonly safetyClass?: string;
  }>;
  readonly objects?: ReadonlyArray<{
    readonly kind: string;
    readonly objectId: string;
  }>;
};

export const qepApplicationBaselineVersion = pgTable(
  "qep_application_baseline_version",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id").notNull(),
    applicationId: text("application_id")
      .notNull()
      .references(() => qepApplication.id),
    status: varchar("status", { length: 32 }).notNull(),
    current: boolean("current").notNull().default(false),
    documentationSetId: text("documentation_set_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    createdBy: text("created_by").notNull(),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
    acceptedBy: text("accepted_by"),
    supersededAt: timestamp("superseded_at", { withTimezone: true }),
  },
  (table) => [
    index("qep_abl_version_tenant_idx").on(table.tenantId),
    index("qep_abl_version_application_idx").on(table.tenantId, table.applicationId),
    uniqueIndex("qep_abl_version_current_uidx")
      .on(table.tenantId, table.applicationId)
      .where(sql`${table.current} = true`),
    check(
      "qep_abl_version_id_prefix_chk",
      sql`${table.id} like 'abl\_%' escape '\' and ${table.id} not like 'rbl\_%' escape '\'`,
    ),
    check(
      "qep_abl_version_status_chk",
      sql`${table.status} in ('draft', 'accepted', 'superseded')`,
    ),
    check(
      "qep_abl_version_current_accepted_chk",
      sql`${table.current} = false or ${table.status} = 'accepted'`,
    ),
  ],
);

export const qepApplicationBaselineFacet = pgTable(
  "qep_application_baseline_facet",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id").notNull(),
    applicationId: text("application_id")
      .notNull()
      .references(() => qepApplication.id),
    baselineVersionId: text("baseline_version_id")
      .notNull()
      .references(() => qepApplicationBaselineVersion.id),
    facet: varchar("facet", { length: 32 }).notNull(),
    authority: varchar("authority", { length: 32 }).notNull(),
    condition: varchar("condition", { length: 32 }),
    provenanceJson: jsonb("provenance_json")
      .$type<StoredProvenanceRecord[]>()
      .notNull(),
    payloadJson: jsonb("payload_json").$type<StoredFacetPayload>().notNull(),
  },
  (table) => [
    uniqueIndex("qep_abl_facet_version_facet_uidx").on(
      table.baselineVersionId,
      table.facet,
    ),
    index("qep_abl_facet_tenant_idx").on(table.tenantId),
    index("qep_abl_facet_application_idx").on(table.tenantId, table.applicationId),
    check(
      "qep_abl_facet_id_chk",
      sql`${table.facet} in ('intent', 'documentation', 'source_context', 'environments', 'quality_context')`,
    ),
    check(
      "qep_abl_facet_authority_chk",
      sql`${table.authority} in ('missing', 'known', 'provisional', 'accepted')`,
    ),
    check(
      "qep_abl_facet_condition_chk",
      sql`${table.condition} is null or ${table.condition} in ('complete', 'partial', 'fragmented', 'outdated', 'conflicting', 'absent')`,
    ),
  ],
);

export const qepDocumentationItem = pgTable(
  "qep_documentation_item",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id").notNull(),
    applicationId: text("application_id")
      .notNull()
      .references(() => qepApplication.id),
    kind: text("kind").notNull(),
    locatorKind: varchar("locator_kind", { length: 32 }).notNull(),
    locatorJson: jsonb("locator_json").$type<Record<string, unknown>>().notNull(),
    authority: varchar("authority", { length: 32 }).notNull(),
    condition: varchar("condition", { length: 32 }),
    provenanceJson: jsonb("provenance_json")
      .$type<StoredProvenanceRecord[]>()
      .notNull(),
    claims: text("claims"),
    origin: text("origin"),
    supersedesItemId: text("supersedes_item_id"),
    current: boolean("current").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
    createdBy: text("created_by").notNull(),
    updatedBy: text("updated_by").notNull(),
  },
  (table) => [
    index("qep_adi_tenant_idx").on(table.tenantId),
    index("qep_adi_application_idx").on(table.tenantId, table.applicationId),
    check("qep_adi_id_prefix_chk", sql`${table.id} like 'adi\_%' escape '\'`),
    check(
      "qep_adi_locator_kind_chk",
      sql`${table.locatorKind} in ('platform_document', 'external_reference', 'source_discovered')`,
    ),
    check(
      "qep_adi_authority_chk",
      sql`${table.authority} in ('missing', 'known', 'provisional', 'accepted')`,
    ),
    check(
      "qep_adi_condition_chk",
      sql`${table.condition} is null or ${table.condition} in ('complete', 'partial', 'fragmented', 'outdated', 'conflicting', 'absent')`,
    ),
    check(
      "qep_adi_locator_no_live_follow_chk",
      sql`not (${table.locatorJson} ? 'currentVersionId')`,
    ),
  ],
);

export const qepDocumentationSet = pgTable(
  "qep_documentation_set",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id").notNull(),
    applicationId: text("application_id")
      .notNull()
      .references(() => qepApplication.id),
    baselineVersionId: text("baseline_version_id")
      .notNull()
      .references(() => qepApplicationBaselineVersion.id),
    condition: varchar("condition", { length: 32 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    createdBy: text("created_by").notNull(),
  },
  (table) => [
    uniqueIndex("qep_ads_version_uidx").on(table.baselineVersionId),
    index("qep_ads_tenant_idx").on(table.tenantId),
    index("qep_ads_application_idx").on(table.tenantId, table.applicationId),
    check("qep_ads_id_prefix_chk", sql`${table.id} like 'ads\_%' escape '\'`),
    check(
      "qep_ads_condition_chk",
      sql`${table.condition} is null or ${table.condition} in ('complete', 'partial', 'fragmented', 'outdated', 'conflicting', 'absent')`,
    ),
  ],
);

export const qepDocumentationSetMember = pgTable(
  "qep_documentation_set_member",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id").notNull(),
    applicationId: text("application_id")
      .notNull()
      .references(() => qepApplication.id),
    documentationSetId: text("documentation_set_id")
      .notNull()
      .references(() => qepDocumentationSet.id),
    itemId: text("item_id")
      .notNull()
      .references(() => qepDocumentationItem.id),
    locatorKind: varchar("locator_kind", { length: 32 }).notNull(),
    locatorJson: jsonb("locator_json").$type<Record<string, unknown>>().notNull(),
    revisionIdentity: text("revision_identity").notNull(),
    integrityAlgorithm: varchar("integrity_algorithm", { length: 32 }),
    integrityHex: text("integrity_hex"),
    pinnedAt: timestamp("pinned_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex("qep_adm_set_item_uidx").on(table.documentationSetId, table.itemId),
    index("qep_adm_tenant_idx").on(table.tenantId),
    index("qep_adm_set_idx").on(table.documentationSetId),
    check(
      "qep_adm_locator_no_live_follow_chk",
      sql`not (${table.locatorJson} ? 'currentVersionId')`,
    ),
    check("qep_adm_revision_chk", sql`char_length(${table.revisionIdentity}) > 0`),
  ],
);

export const qepDocumentationConflict = pgTable(
  "qep_documentation_conflict",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id").notNull(),
    applicationId: text("application_id")
      .notNull()
      .references(() => qepApplication.id),
    itemIdA: text("item_id_a")
      .notNull()
      .references(() => qepDocumentationItem.id),
    itemIdB: text("item_id_b")
      .notNull()
      .references(() => qepDocumentationItem.id),
    assessment: text("assessment").notNull(),
    provenanceJson: jsonb("provenance_json")
      .$type<StoredProvenanceRecord[]>()
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    createdBy: text("created_by").notNull(),
  },
  (table) => [
    index("qep_adc_tenant_idx").on(table.tenantId),
    index("qep_adc_application_idx").on(table.tenantId, table.applicationId),
    check("qep_adc_id_prefix_chk", sql`${table.id} like 'adc\_%' escape '\'`),
    check("qep_adc_two_items_chk", sql`${table.itemIdA} <> ${table.itemIdB}`),
  ],
);

export type StoredObservationEvidence = {
  readonly itemIds?: readonly string[];
  readonly documentationSetId?: string;
  readonly kindGroup?: string;
  readonly facet?: string;
  readonly pin?: {
    readonly locator: Record<string, unknown>;
    readonly revisionIdentity: string;
    readonly integrity?: { readonly algorithm: string; readonly hex: string };
  };
  readonly conflictId?: string;
  readonly extractionId?: string;
  readonly ruleId?: string;
  readonly classifierId?: string;
  readonly aiProposalId?: string;
  readonly aiProvider?: string;
  readonly aiModel?: string;
  readonly aiRunId?: string;
};

export const qepDocumentationObservation = pgTable(
  "qep_documentation_observation",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id").notNull(),
    applicationId: text("application_id")
      .notNull()
      .references(() => qepApplication.id),
    scope: varchar("scope", { length: 32 }).notNull(),
    statement: text("statement").notNull(),
    cause: varchar("cause", { length: 32 }).notNull(),
    provenanceKind: varchar("provenance_kind", { length: 32 }).notNull(),
    provenanceJson: jsonb("provenance_json").$type<StoredProvenanceRecord>().notNull(),
    recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull(),
    evidenceJson: jsonb("evidence_json").$type<StoredObservationEvidence>().notNull(),
    pinRevisionIdentity: text("pin_revision_identity"),
    pinLocatorJson: jsonb("pin_locator_json").$type<Record<string, unknown> | null>(),
    pinIntegrityAlgorithm: varchar("pin_integrity_algorithm", { length: 32 }),
    pinIntegrityHex: text("pin_integrity_hex"),
    documentationSetId: text("documentation_set_id").references(
      () => qepDocumentationSet.id,
    ),
    supersedesObservationId: text("supersedes_observation_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    createdBy: text("created_by").notNull(),
  },
  (table) => [
    index("qep_ado_tenant_idx").on(table.tenantId),
    index("qep_ado_application_idx").on(table.tenantId, table.applicationId),
    index("qep_ado_pin_idx").on(table.tenantId, table.pinRevisionIdentity),
    check("qep_ado_id_prefix_chk", sql`${table.id} like 'ado\_%' escape '\'`),
    check(
      "qep_ado_scope_chk",
      sql`${table.scope} in ('item', 'kind_group', 'set', 'facet')`,
    ),
    check(
      "qep_ado_cause_chk",
      sql`${table.cause} in ('deterministic_rule', 'heuristic', 'ai_proposal', 'human')`,
    ),
    check(
      "qep_ado_provenance_chk",
      sql`${table.provenanceKind} in ('USER-PROVIDED', 'OBSERVED', 'INFERRED', 'AI-PROPOSED')`,
    ),
    check("qep_ado_statement_chk", sql`char_length(${table.statement}) > 0`),
    check(
      "qep_ado_locator_no_live_follow_chk",
      sql`${table.pinLocatorJson} is null or not (${table.pinLocatorJson} ? 'currentVersionId')`,
    ),
  ],
);

export type StoredExtractionArtefact = {
  readonly kind: "text" | "json" | "yaml";
  readonly text?: string;
  readonly value?: unknown;
};

export const qepDocumentationExtraction = pgTable(
  "qep_documentation_extraction",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id").notNull(),
    applicationId: text("application_id")
      .notNull()
      .references(() => qepApplication.id),
    itemId: text("item_id")
      .notNull()
      .references(() => qepDocumentationItem.id),
    pinRevisionIdentity: text("pin_revision_identity").notNull(),
    pinLocatorJson: jsonb("pin_locator_json")
      .$type<Record<string, unknown>>()
      .notNull(),
    pinIntegrityAlgorithm: varchar("pin_integrity_algorithm", { length: 32 }),
    pinIntegrityHex: text("pin_integrity_hex"),
    sourceMimeType: varchar("source_mime_type", { length: 128 }),
    displayFilename: text("display_filename"),
    byteLength: integer("byte_length"),
    method: varchar("method", { length: 32 }).notNull(),
    understandingState: varchar("understanding_state", { length: 64 }).notNull(),
    extractedAt: timestamp("extracted_at", { withTimezone: true }).notNull(),
    artefactJson: jsonb("artefact_json").$type<StoredExtractionArtefact | null>(),
    artefactDigestHex: text("artefact_digest_hex"),
    unavailabilityReason: varchar("unavailability_reason", { length: 64 }),
    supersedesExtractionId: text("supersedes_extraction_id"),
    provenanceJson: jsonb("provenance_json").$type<StoredProvenanceRecord>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    createdBy: text("created_by").notNull(),
  },
  (table) => [
    index("qep_ade_tenant_idx").on(table.tenantId),
    index("qep_ade_application_idx").on(table.tenantId, table.applicationId),
    index("qep_ade_item_pin_idx").on(
      table.tenantId,
      table.itemId,
      table.pinRevisionIdentity,
    ),
    check("qep_ade_id_prefix_chk", sql`${table.id} like 'ade\_%' escape '\'`),
    check(
      "qep_ade_method_chk",
      sql`${table.method} in ('none', 'metadata_only', 'utf8_text', 'markdown', 'json', 'yaml')`,
    ),
    check(
      "qep_ade_state_chk",
      sql`${table.understandingState} in ('registered_not_content_understood', 'metadata_understood', 'content_understood')`,
    ),
    check(
      "qep_ade_locator_no_live_follow_chk",
      sql`not (${table.pinLocatorJson} ? 'currentVersionId')`,
    ),
  ],
);

export const qepApplicationBaselineSchema = {
  qepApplicationBaselineVersion,
  qepApplicationBaselineFacet,
  qepDocumentationItem,
  qepDocumentationSet,
  qepDocumentationSetMember,
  qepDocumentationConflict,
  qepDocumentationObservation,
  qepDocumentationExtraction,
};
