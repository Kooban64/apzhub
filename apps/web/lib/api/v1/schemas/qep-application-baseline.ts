/**
 * AB-FND-04 Application Baseline HTTP bodies.
 * Strict schemas reject actor, tenant, authority-status, and live-follow smuggling.
 * Requirement Baseline schemas in `./qep` remain a different object (`rbl_`).
 */
import { z } from "zod";

const integrityPinSchema = z
  .object({
    algorithm: z.literal("sha256"),
    hex: z.string().min(1).max(128),
  })
  .strict();

const platformDocumentLocatorSchema = z
  .object({
    kind: z.literal("platform_document"),
    documentId: z.string().min(1).max(128),
    versionId: z.string().min(1).max(128),
    integrity: integrityPinSchema.optional(),
  })
  .strict();

const externalReferenceLocatorSchema = z
  .object({
    kind: z.literal("external_reference"),
    system: z.string().min(1).max(128),
    reference: z.string().min(1).max(512),
    revision: z.string().min(1).max(128).optional(),
    integrity: integrityPinSchema.optional(),
  })
  .strict();

const sourceDiscoveredLocatorSchema = z
  .object({
    kind: z.literal("source_discovered"),
    scmRepositoryId: z.string().min(1).max(128),
    path: z.string().min(1).max(1024),
    revision: z.string().min(1).max(128).optional(),
    integrity: integrityPinSchema.optional(),
  })
  .strict();

export const qepApplicationBaselineLocatorSchema = z.discriminatedUnion("kind", [
  platformDocumentLocatorSchema,
  externalReferenceLocatorSchema,
  sourceDiscoveredLocatorSchema,
]);

export const qepApplicationBaselineCreateDraftBodySchema = z.object({}).strict();

export const qepApplicationBaselineAcceptBodySchema = z
  .object({
    correlationId: z.string().min(1).max(128).optional(),
  })
  .strict();

export const qepApplicationBaselineFacetPatchBodySchema = z
  .object({
    facet: z.enum([
      "intent",
      "documentation",
      "source_context",
      "environments",
      "quality_context",
    ]),
    authority: z.enum(["missing", "known", "provisional"]).optional(),
    condition: z
      .enum(["complete", "partial", "fragmented", "outdated", "conflicting", "absent"])
      .optional(),
  })
  .strict()
  .refine((value) => value.authority !== undefined || value.condition !== undefined, {
    message: "authority or condition is required",
  });

export const qepApplicationBaselineCreateItemBodySchema = z
  .object({
    kind: z.string().min(1).max(128),
    locator: qepApplicationBaselineLocatorSchema,
    claims: z.string().max(4000).optional(),
    origin: z.string().max(256).optional(),
    condition: z
      .enum(["complete", "partial", "fragmented", "outdated", "conflicting", "absent"])
      .optional(),
  })
  .strict();

export const qepApplicationBaselineAddSetMemberBodySchema = z
  .object({
    itemId: z.string().min(1).max(128),
  })
  .strict();

export const qepApplicationBaselineRecordConflictBodySchema = z
  .object({
    itemIdA: z.string().min(1).max(128),
    itemIdB: z.string().min(1).max(128),
    assessment: z.string().min(1).max(4000),
  })
  .strict();

export const qepApplicationBaselineRecordObservationBodySchema = z
  .object({
    scope: z.enum(["item", "kind_group", "set", "facet"]),
    statement: z.string().min(1).max(4000),
    cause: z.enum(["deterministic_rule", "heuristic", "ai_proposal", "human"]),
    provenanceKind: z.enum(["USER-PROVIDED", "OBSERVED", "INFERRED", "AI-PROPOSED"]),
    itemIds: z.array(z.string().min(1).max(128)).max(32).optional(),
    documentationSetId: z.string().min(1).max(128).optional(),
    kindGroup: z.string().min(1).max(128).optional(),
    facet: z
      .enum([
        "intent",
        "documentation",
        "source_context",
        "environments",
        "quality_context",
      ])
      .optional(),
    pin: z
      .object({
        locator: qepApplicationBaselineLocatorSchema,
        revisionIdentity: z.string().min(1).max(256).optional(),
        integrity: integrityPinSchema.optional(),
      })
      .strict()
      .optional(),
    conflictId: z.string().min(1).max(128).optional(),
    ruleId: z.string().min(1).max(256).optional(),
    classifierId: z.string().min(1).max(256).optional(),
    aiProposalId: z.string().min(1).max(128).optional(),
    aiProvider: z.string().min(1).max(128).optional(),
    aiModel: z.string().min(1).max(128).optional(),
    aiRunId: z.string().min(1).max(128).optional(),
    supersedesObservationId: z.string().min(1).max(128).optional(),
    extractionId: z.string().min(1).max(128).optional(),
  })
  .strict();

export const qepApplicationBaselineReferenceExistingDocumentBodySchema = z
  .object({
    documentId: z.string().min(1).max(128),
    versionId: z.string().min(1).max(128),
    integrity: integrityPinSchema.optional(),
    kind: z.string().min(1).max(128).optional(),
  })
  .strict();

export const qepApplicationBaselineArchiveCommitBodySchema = z
  .object({
    memberPaths: z.array(z.string().min(1).max(1024)).max(256).optional(),
  })
  .strict();

export const qepApplicationBaselineExternalReferenceBodySchema = z
  .object({
    system: z.string().min(1).max(64),
    reference: z.string().min(1).max(512),
    displayName: z.string().min(1).max(256).optional(),
    kind: z.string().min(1).max(128).optional(),
    revision: z.string().min(1).max(128).optional(),
    integrity: integrityPinSchema.optional(),
  })
  .strict();

export const qepApplicationBaselineUnderstandDocumentationItemBodySchema = z
  .object({
    itemId: z.string().min(1).max(128),
  })
  .strict();

export const qepApplicationBaselineAssessDocumentationBodySchema = z
  .object({
    baselineVersionId: z.string().min(1).max(128).optional(),
    kindGroup: z.string().min(1).max(128).optional(),
  })
  .strict();

export const qepApplicationBaselinePutIntentBodySchema = z.union([
  z
    .object({
      text: z.string().min(1).max(32_000),
    })
    .strict(),
  z
    .object({
      source: z.literal("application_description"),
    })
    .strict(),
]);

export const qepApplicationBaselineQualityContextObjectBodySchema = z
  .object({
    kind: z.enum([
      "requirement",
      "requirement_baseline",
      "test_plan",
      "test_suite",
      "test_case",
      "test_run",
      "defect",
      "quality_risk",
      "evidence",
      "quality_gate",
      "gate_evaluation",
    ]),
    objectId: z.string().min(1).max(128),
  })
  .strict();

export const qepApplicationBaselineSourceContextRepositoryBodySchema = z
  .object({
    scmRepositoryId: z.string().min(1).max(128).optional(),
    applicationRepositoryId: z.string().min(1).max(128).optional(),
  })
  .strict()
  .refine((value) => Boolean(value.scmRepositoryId || value.applicationRepositoryId), {
    message: "repository identity required",
  });

export const qepApplicationBaselineEnvironmentContextBodySchema = z
  .object({
    applicationEnvironmentId: z.string().min(1).max(128),
  })
  .strict();
