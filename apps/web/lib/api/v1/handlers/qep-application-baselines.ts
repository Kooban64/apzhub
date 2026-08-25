/**
 * AB-FND-04 — Application-child Baseline HTTP handlers.
 * Delegates only to the frozen `qep-application-baseline` service.
 * No customer UI. AB-07-A is named-facet accept APIs only.
 */
import type { NextRequest } from "next/server";
import type { ZodType } from "zod";

import {
  asApplicationBaselineVersionId,
  asDocumentationExtractionId,
  asDocumentationItemId,
  asDocumentationObservationId,
  asDocumentationSetId,
  type ApplicationBaselineVersion,
  type DocumentationLocator,
} from "@apzhub/qep-application-baseline";

import type { PlatformApiRequestContext } from "../auth/with-platform-api-auth";
import { PlatformApiHttpError } from "../errors";
import { jsonDataResponse } from "../response";
import {
  qepApplicationBaselineAcceptBodySchema,
  qepApplicationBaselineAddSetMemberBodySchema,
  qepApplicationBaselineCreateDraftBodySchema,
  qepApplicationBaselineCreateItemBodySchema,
  qepApplicationBaselineFacetPatchBodySchema,
  qepApplicationBaselineRecordConflictBodySchema,
  qepApplicationBaselineRecordObservationBodySchema,
  qepApplicationBaselineUnderstandDocumentationItemBodySchema,
  qepApplicationBaselineAssessDocumentationBodySchema,
  qepApplicationBaselinePutIntentBodySchema,
  qepApplicationBaselineQualityContextObjectBodySchema,
  qepApplicationBaselineSourceContextRepositoryBodySchema,
  qepApplicationBaselineEnvironmentContextBodySchema,
} from "../schemas/qep-application-baseline";
import { baselineActorFromAuthenticatedContext } from "@/lib/qep/application-baseline-actor";
import { createRequestApplicationBaselineService } from "@/lib/qep/application-baseline-runtime";
import { getApplicationService } from "@/lib/qep/application-runtime";
import {
  isApplicationInScope,
  resolveQepApplicationScope,
} from "@/lib/qep/application-scope";
import { requireQepPermission, sessionTenantId } from "./require-qep-permission";

type RouteContext = { params: Promise<Record<string, string>> };

const PUBLIC_NOT_FOUND_MESSAGE = "Not found";

function requireParam(
  params: Record<string, string> | undefined,
  name: string,
): string {
  const value = params?.[name]?.trim();
  if (!value) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: `${name} is required`,
    });
  }
  return value;
}

function versionIdParam(value: string) {
  try {
    return asApplicationBaselineVersionId(value);
  } catch {
    throw new PlatformApiHttpError(404, {
      code: "NOT_FOUND",
      message: PUBLIC_NOT_FOUND_MESSAGE,
    });
  }
}

function itemIdParam(value: string) {
  try {
    return asDocumentationItemId(value);
  } catch {
    throw new PlatformApiHttpError(404, {
      code: "NOT_FOUND",
      message: PUBLIC_NOT_FOUND_MESSAGE,
    });
  }
}

function observationIdParam(value: string) {
  try {
    return asDocumentationObservationId(value);
  } catch {
    throw new PlatformApiHttpError(404, {
      code: "NOT_FOUND",
      message: PUBLIC_NOT_FOUND_MESSAGE,
    });
  }
}

function extractionIdParam(value: string) {
  try {
    return asDocumentationExtractionId(value);
  } catch {
    throw new PlatformApiHttpError(404, {
      code: "NOT_FOUND",
      message: PUBLIC_NOT_FOUND_MESSAGE,
    });
  }
}

function mapBaselineError(error: unknown): never {
  const message = error instanceof Error ? error.message : String(error);

  if (
    message === "application.not_found" ||
    message === "application_baseline.application.not_found" ||
    message === "application_baseline.application.isolated" ||
    message === "application_baseline.tenant.isolated" ||
    message === "application_baseline.application.lookup_required"
  ) {
    throw new PlatformApiHttpError(404, {
      code: "NOT_FOUND",
      message: PUBLIC_NOT_FOUND_MESSAGE,
    });
  }

  if (
    message === "application_baseline.version.not_found" ||
    message === "application_baseline.current.not_found" ||
    message === "application_baseline.set.not_found" ||
    message === "application_baseline.item.not_found" ||
    message === "application_baseline.observation.not_found" ||
    message === "application_baseline.extraction.not_found" ||
    message === "application_baseline.conflict.not_found"
  ) {
    throw new PlatformApiHttpError(404, {
      code: "NOT_FOUND",
      message: PUBLIC_NOT_FOUND_MESSAGE,
    });
  }

  if (
    message === "application_baseline.permission_required" ||
    message === "application_baseline.accepted.permission_required" ||
    message === "application_baseline.actor.mismatch"
  ) {
    throw new PlatformApiHttpError(403, {
      code: "FORBIDDEN",
      message: "Missing permission",
    });
  }

  if (message === "application_baseline.accepted.human_only") {
    throw new PlatformApiHttpError(403, {
      code: "FORBIDDEN",
      message: "Human acceptance authority is required",
    });
  }

  if (
    message === "application_baseline.version.frozen" ||
    message === "application_baseline.membership.immutable_after_accept" ||
    message === "application_baseline.identity.immutable" ||
    message === "application_baseline.observation.immutable" ||
    message === "application_baseline.extraction.immutable" ||
    message === "application_baseline.documentation.already_accepted" ||
    message === "application_baseline.quality_context.already_accepted" ||
    message === "application_baseline.facet.accepted_immutable"
  ) {
    throw new PlatformApiHttpError(409, {
      code: "CONFLICT",
      message: "Historical baseline state is immutable",
    });
  }

  if (message === "application_baseline.human_acceptance.retired") {
    throw new PlatformApiHttpError(409, {
      code: "CONFLICT",
      message: "All-facet baseline acceptance is retired",
    });
  }

  if (
    message === "application_baseline.version.not_accepted" ||
    message === "application_baseline.snapshot.not_accepted"
  ) {
    throw new PlatformApiHttpError(409, {
      code: "CONFLICT",
      message: "Invalid baseline transition",
    });
  }

  if (
    message === "application_baseline.pin.must_not_live_follow" ||
    message === "application_baseline.locator.invalid" ||
    message === "application_baseline.documents.not_found" ||
    message === "application_baseline.condition_authority_collision" ||
    message === "application_baseline.discovery_is_not_acceptance" ||
    message === "application_baseline.ingest_is_not_acceptance" ||
    message === "application_baseline.ai_proposal_is_not_acceptance" ||
    message === "application_baseline.conflict.requires_two_items" ||
    message.startsWith("application_baseline.observation.") ||
    message.startsWith("application_baseline.extraction.") ||
    message.startsWith("application_baseline.version_id") ||
    message.startsWith("application_baseline.documentation_")
  ) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Invalid baseline request",
    });
  }

  if (
    message === "application_baseline.intent.ai_cannot_author" ||
    message === "application_baseline.quality_context.ai_cannot_bind" ||
    message === "application_baseline.source_context.ai_cannot_bind" ||
    message === "application_baseline.environments.ai_cannot_bind"
  ) {
    throw new PlatformApiHttpError(403, {
      code: "FORBIDDEN",
      message: "Missing permission",
    });
  }

  if (
    message === "application_baseline.quality_context.not_found" ||
    message === "application_baseline.source_context.not_found" ||
    message === "application_baseline.environments.not_found"
  ) {
    throw new PlatformApiHttpError(404, {
      code: "NOT_FOUND",
      message: PUBLIC_NOT_FOUND_MESSAGE,
    });
  }

  if (message.startsWith("application_baseline.intent.")) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Invalid baseline request",
    });
  }

  if (message.startsWith("application_baseline.documentation.")) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Invalid baseline request",
    });
  }

  if (message.startsWith("application_baseline.quality_context.")) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Invalid baseline request",
    });
  }

  if (message.startsWith("application_baseline.source_context.")) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Invalid baseline request",
    });
  }

  if (
    message.startsWith("application_baseline.environments.") ||
    message.startsWith("application_baseline.environment.")
  ) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Invalid baseline request",
    });
  }

  if (
    message === "application_baseline.persistence.postgres_db_required" ||
    message === "application_baseline.persistence.memory_not_allowed"
  ) {
    throw new PlatformApiHttpError(503, {
      code: "TEMPORARY_FAILURE",
      message: "Dependency temporarily unavailable",
    });
  }

  throw new PlatformApiHttpError(400, {
    code: "VALIDATION_FAILED",
    message: "Invalid baseline request",
  });
}

async function parseBody<T>(request: NextRequest, schema: ZodType<T>): Promise<T> {
  const raw = (await request.json().catch(() => ({}))) as unknown;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Invalid baseline request",
    });
  }
  return parsed.data;
}

function requireApplicationAccess(
  context: PlatformApiRequestContext,
  applicationId: string,
): void {
  const scope = resolveQepApplicationScope(context.serviceContext.permissions);
  if (!isApplicationInScope(applicationId, scope)) {
    throw new PlatformApiHttpError(404, {
      code: "NOT_FOUND",
      message: PUBLIC_NOT_FOUND_MESSAGE,
    });
  }
}

async function requireAccessibleApplication(
  context: PlatformApiRequestContext,
  applicationId: string,
): Promise<{ readonly tenantId: string; readonly applicationId: string }> {
  const tenantId = sessionTenantId(context);
  requireApplicationAccess(context, applicationId);
  try {
    await getApplicationService().get(tenantId, applicationId);
  } catch {
    throw new PlatformApiHttpError(404, {
      code: "NOT_FOUND",
      message: PUBLIC_NOT_FOUND_MESSAGE,
    });
  }
  return { tenantId, applicationId };
}

function serviceFor(context: PlatformApiRequestContext) {
  return createRequestApplicationBaselineService(
    baselineActorFromAuthenticatedContext(context),
  );
}

export async function handleListApplicationBaselines(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const versions = await serviceFor(context).listVersions(tenantId, applicationId);
    return jsonDataResponse({ versions }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleCreateApplicationBaselineDraft(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  await parseBody(request, qepApplicationBaselineCreateDraftBodySchema);
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const version = await serviceFor(context).createDraftVersion({
      tenantId,
      applicationId,
      actorId: actor.actorId,
    });
    return jsonDataResponse({ version }, context.tracing, { status: 201 });
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleGetCurrentApplicationBaseline(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const version = await serviceFor(context).getCurrentVersion(
      tenantId,
      applicationId,
    );
    if (!version) {
      throw new Error("application_baseline.current.not_found");
    }
    return jsonDataResponse({ version }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleGetApplicationBaselineVersion(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const version = await serviceFor(context).getVersion(
      tenantId,
      applicationId,
      baselineVersionId,
    );
    return jsonDataResponse({ version }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handlePatchApplicationBaselineFacets(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(request, qepApplicationBaselineFacetPatchBodySchema);
  const actor = baselineActorFromAuthenticatedContext(context);
  const service = serviceFor(context);
  try {
    let version: ApplicationBaselineVersion | undefined;
    if (body.authority !== undefined) {
      version = await service.setFacetAuthority({
        tenantId,
        baselineVersionId,
        facet: body.facet,
        authority: body.authority,
        actorId: actor.actorId,
      });
    }
    if (body.condition !== undefined) {
      version = await service.setFacetCondition({
        tenantId,
        baselineVersionId,
        facet: body.facet,
        condition: body.condition,
        actorId: actor.actorId,
      });
    }
    if (!version) {
      throw new PlatformApiHttpError(400, {
        code: "VALIDATION_FAILED",
        message: "Invalid baseline request",
      });
    }
    return jsonDataResponse({ version }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleAcceptApplicationBaseline(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.accept");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(request, qepApplicationBaselineAcceptBodySchema);
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const acceptance = await serviceFor(context).recordHumanAcceptance({
      tenantId,
      applicationId,
      baselineVersionId,
      actorId: actor.actorId,
      actorKind: "human",
      ...(body.correlationId ? { correlationId: body.correlationId } : {}),
    });
    return jsonDataResponse({ acceptance }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleGetApplicationBaselineSnapshot(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const snapshot = await serviceFor(context).readAcceptedSnapshot(
      tenantId,
      applicationId,
      baselineVersionId,
    );
    return jsonDataResponse(snapshot, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleGetApplicationBaselineDocumentationSet(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const documentationSet = await serviceFor(context).getSetForVersion(
      tenantId,
      applicationId,
      baselineVersionId,
    );
    return jsonDataResponse({ documentationSet }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleAddApplicationBaselineSetMember(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(request, qepApplicationBaselineAddSetMemberBodySchema);
  const actor = baselineActorFromAuthenticatedContext(context);
  const service = serviceFor(context);
  try {
    const set = await service.getSetForVersion(
      tenantId,
      applicationId,
      baselineVersionId,
    );
    const documentationSet = await service.addItemToSet(
      tenantId,
      asDocumentationSetId(set.id),
      itemIdParam(body.itemId),
      actor.actorId,
    );
    return jsonDataResponse({ documentationSet }, context.tracing, { status: 201 });
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleListApplicationDocumentationItems(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const items = await serviceFor(context).listItems(tenantId, applicationId);
    return jsonDataResponse({ items }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleCreateApplicationDocumentationItem(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(request, qepApplicationBaselineCreateItemBodySchema);
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const item = await serviceFor(context).createItem({
      tenantId,
      applicationId,
      kind: body.kind,
      locator: body.locator as DocumentationLocator,
      actorId: actor.actorId,
      ...(body.claims ? { claims: body.claims } : {}),
      ...(body.origin ? { origin: body.origin } : {}),
      ...(body.condition ? { condition: body.condition } : {}),
    });
    return jsonDataResponse({ item }, context.tracing, { status: 201 });
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleListApplicationDocumentationConflicts(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const conflicts = await serviceFor(context).listConflicts(tenantId, applicationId);
    return jsonDataResponse({ conflicts }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleRecordApplicationDocumentationConflict(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(request, qepApplicationBaselineRecordConflictBodySchema);
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const conflict = await serviceFor(context).recordConflict({
      tenantId,
      applicationId,
      itemIdA: itemIdParam(body.itemIdA),
      itemIdB: itemIdParam(body.itemIdB),
      assessment: body.assessment,
      actorId: actor.actorId,
    });
    return jsonDataResponse({ conflict }, context.tracing, { status: 201 });
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleListApplicationDocumentationObservations(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const observations = await serviceFor(context).listObservations(
      tenantId,
      applicationId,
    );
    return jsonDataResponse({ observations }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleGetApplicationDocumentationObservation(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const observationId = observationIdParam(requireParam(params, "observationId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const observation = await serviceFor(context).getObservation(
      tenantId,
      applicationId,
      observationId,
    );
    return jsonDataResponse({ observation }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleRecordApplicationDocumentationObservation(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(
    request,
    qepApplicationBaselineRecordObservationBodySchema,
  );
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const observation = await serviceFor(context).recordObservation({
      tenantId,
      applicationId,
      actorId: actor.actorId,
      scope: body.scope,
      statement: body.statement,
      cause: body.cause,
      provenanceKind: body.provenanceKind,
      ...(body.itemIds ? { itemIds: body.itemIds.map((id) => itemIdParam(id)) } : {}),
      ...(body.documentationSetId
        ? { documentationSetId: asDocumentationSetId(body.documentationSetId) }
        : {}),
      ...(body.kindGroup ? { kindGroup: body.kindGroup } : {}),
      ...(body.facet ? { facet: body.facet } : {}),
      ...(body.pin
        ? {
            pin: {
              locator: body.pin.locator as DocumentationLocator,
              ...(body.pin.revisionIdentity
                ? { revisionIdentity: body.pin.revisionIdentity }
                : {}),
              ...(body.pin.integrity ? { integrity: body.pin.integrity } : {}),
            },
          }
        : {}),
      ...(body.conflictId ? { conflictId: body.conflictId } : {}),
      ...(body.ruleId ? { ruleId: body.ruleId } : {}),
      ...(body.classifierId ? { classifierId: body.classifierId } : {}),
      ...(body.aiProposalId ? { aiProposalId: body.aiProposalId } : {}),
      ...(body.aiProvider ? { aiProvider: body.aiProvider } : {}),
      ...(body.aiModel ? { aiModel: body.aiModel } : {}),
      ...(body.aiRunId ? { aiRunId: body.aiRunId } : {}),
      ...(body.supersedesObservationId
        ? { supersedesObservationId: observationIdParam(body.supersedesObservationId) }
        : {}),
      ...(body.extractionId
        ? { extractionId: asDocumentationExtractionId(body.extractionId) }
        : {}),
    });
    return jsonDataResponse({ observation }, context.tracing, { status: 201 });
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleListApplicationDocumentationExtractions(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const extractions = await serviceFor(context).listExtractions(
      tenantId,
      applicationId,
    );
    return jsonDataResponse({ extractions }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleGetApplicationDocumentationExtraction(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const extractionId = extractionIdParam(requireParam(params, "extractionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const extraction = await serviceFor(context).getExtraction(
      tenantId,
      applicationId,
      extractionId,
    );
    return jsonDataResponse({ extraction }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleUnderstandApplicationDocumentationItem(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(
    request,
    qepApplicationBaselineUnderstandDocumentationItemBodySchema,
  );
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const extraction = await serviceFor(context).understandDocumentationItem({
      tenantId,
      applicationId,
      actorId: actor.actorId,
      itemId: itemIdParam(body.itemId),
    });
    return jsonDataResponse({ extraction }, context.tracing, { status: 201 });
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleGetApplicationDocumentationAssessment(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const rawVersionId = request.nextUrl.searchParams.get("baselineVersionId")?.trim();
  try {
    const assessment = await serviceFor(context).getDocumentationAssessment(
      tenantId,
      applicationId,
      rawVersionId ? versionIdParam(rawVersionId) : undefined,
    );
    return jsonDataResponse({ assessment }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleAssessApplicationDocumentation(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(
    request,
    qepApplicationBaselineAssessDocumentationBodySchema,
  );
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const assessment = await serviceFor(context).assessDocumentation({
      tenantId,
      applicationId,
      actorId: actor.actorId,
      ...(body.baselineVersionId
        ? { baselineVersionId: versionIdParam(body.baselineVersionId) }
        : {}),
      ...(body.kindGroup ? { kindGroup: body.kindGroup } : {}),
    });
    return jsonDataResponse({ assessment }, context.tracing, { status: 201 });
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleGetApplicationBaselineIntent(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const intent = await serviceFor(context).getIntent(
      tenantId,
      applicationId,
      baselineVersionId,
    );
    return jsonDataResponse({ intent }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handlePutApplicationBaselineIntent(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(request, qepApplicationBaselinePutIntentBodySchema);
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const version = await serviceFor(context).putIntentStatement({
      tenantId,
      applicationId,
      baselineVersionId,
      actorId: actor.actorId,
      ...("source" in body
        ? { source: "application_description" as const }
        : { text: body.text }),
    });
    return jsonDataResponse({ version }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleClearApplicationBaselineIntent(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const version = await serviceFor(context).clearIntentStatement({
      tenantId,
      applicationId,
      baselineVersionId,
      actorId: actor.actorId,
    });
    return jsonDataResponse({ version }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleAcceptApplicationBaselineIntent(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.accept");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(request, qepApplicationBaselineAcceptBodySchema);
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const acceptance = await serviceFor(context).recordHumanAcceptanceOfIntent({
      tenantId,
      applicationId,
      baselineVersionId,
      actorId: actor.actorId,
      actorKind: "human",
      ...(body.correlationId ? { correlationId: body.correlationId } : {}),
    });
    return jsonDataResponse({ acceptance }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleAcceptApplicationBaselineDocumentation(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.accept");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(request, qepApplicationBaselineAcceptBodySchema);
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const acceptance = await serviceFor(context).recordHumanAcceptanceOfDocumentation({
      tenantId,
      applicationId,
      baselineVersionId,
      actorId: actor.actorId,
      actorKind: "human",
      ...(body.correlationId ? { correlationId: body.correlationId } : {}),
    });
    return jsonDataResponse({ acceptance }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleAcceptApplicationBaselineQualityContext(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.accept");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(request, qepApplicationBaselineAcceptBodySchema);
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const acceptance = await serviceFor(context).recordHumanAcceptanceOfQualityContext({
      tenantId,
      applicationId,
      baselineVersionId,
      actorId: actor.actorId,
      actorKind: "human",
      ...(body.correlationId ? { correlationId: body.correlationId } : {}),
    });
    return jsonDataResponse({ acceptance }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleGetApplicationBaselineQualityContext(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const qualityContext = await serviceFor(context).getQualityContext(
      tenantId,
      applicationId,
      baselineVersionId,
    );
    return jsonDataResponse({ qualityContext }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleBindApplicationBaselineQualityContextObject(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(
    request,
    qepApplicationBaselineQualityContextObjectBodySchema,
  );
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const version = await serviceFor(context).bindQualityContextObject({
      tenantId,
      applicationId,
      baselineVersionId,
      actorId: actor.actorId,
      kind: body.kind,
      objectId: body.objectId,
    });
    return jsonDataResponse({ version }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleUnbindApplicationBaselineQualityContextObject(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const parsed = qepApplicationBaselineQualityContextObjectBodySchema.safeParse({
    kind: request.nextUrl.searchParams.get("kind"),
    objectId: request.nextUrl.searchParams.get("objectId"),
  });
  if (!parsed.success) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Invalid baseline request",
    });
  }
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const version = await serviceFor(context).unbindQualityContextObject({
      tenantId,
      applicationId,
      baselineVersionId,
      actorId: actor.actorId,
      kind: parsed.data.kind,
      objectId: parsed.data.objectId,
    });
    return jsonDataResponse({ version }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleGetApplicationBaselineSourceContext(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const sourceContext = await serviceFor(context).getSourceContext(
      tenantId,
      applicationId,
      baselineVersionId,
    );
    return jsonDataResponse({ sourceContext }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleBindApplicationBaselineSourceContextRepository(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(
    request,
    qepApplicationBaselineSourceContextRepositoryBodySchema,
  );
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const version = await serviceFor(context).bindSourceContextRepository({
      tenantId,
      applicationId,
      baselineVersionId,
      actorId: actor.actorId,
      ...(body.scmRepositoryId ? { scmRepositoryId: body.scmRepositoryId } : {}),
      ...(body.applicationRepositoryId
        ? { applicationRepositoryId: body.applicationRepositoryId }
        : {}),
    });
    return jsonDataResponse({ version }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleUnbindApplicationBaselineSourceContextRepository(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const parsed = qepApplicationBaselineSourceContextRepositoryBodySchema.safeParse({
    scmRepositoryId: request.nextUrl.searchParams.get("scmRepositoryId") ?? undefined,
    applicationRepositoryId:
      request.nextUrl.searchParams.get("applicationRepositoryId") ?? undefined,
  });
  if (!parsed.success) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Invalid baseline request",
    });
  }
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const version = await serviceFor(context).unbindSourceContextRepository({
      tenantId,
      applicationId,
      baselineVersionId,
      actorId: actor.actorId,
      ...(parsed.data.scmRepositoryId
        ? { scmRepositoryId: parsed.data.scmRepositoryId }
        : {}),
      ...(parsed.data.applicationRepositoryId
        ? { applicationRepositoryId: parsed.data.applicationRepositoryId }
        : {}),
    });
    return jsonDataResponse({ version }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleGetApplicationBaselineEnvironments(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const environmentContext = await serviceFor(context).getEnvironments(
      tenantId,
      applicationId,
      baselineVersionId,
    );
    return jsonDataResponse({ environmentContext }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleBindApplicationBaselineEnvironmentContext(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(
    request,
    qepApplicationBaselineEnvironmentContextBodySchema,
  );
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const version = await serviceFor(context).bindEnvironmentContext({
      tenantId,
      applicationId,
      baselineVersionId,
      actorId: actor.actorId,
      applicationEnvironmentId: body.applicationEnvironmentId,
    });
    return jsonDataResponse({ version }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}

export async function handleUnbindApplicationBaselineEnvironmentContext(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const baselineVersionId = versionIdParam(requireParam(params, "baselineVersionId"));
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const parsed = qepApplicationBaselineEnvironmentContextBodySchema.safeParse({
    applicationEnvironmentId:
      request.nextUrl.searchParams.get("applicationEnvironmentId") ?? undefined,
  });
  if (!parsed.success) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Invalid baseline request",
    });
  }
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const version = await serviceFor(context).unbindEnvironmentContext({
      tenantId,
      applicationId,
      baselineVersionId,
      actorId: actor.actorId,
      applicationEnvironmentId: parsed.data.applicationEnvironmentId,
    });
    return jsonDataResponse({ version }, context.tracing);
  } catch (error) {
    mapBaselineError(error);
  }
}
