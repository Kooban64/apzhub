/**
 * AB-06-B — Production Authorisation HTTP. API-only. No UI.
 * Grant/revoke are human-only from the authenticated session.
 */
import type { NextRequest } from "next/server";
import type { ZodType } from "zod";

import { asProductionAuthorisationId } from "@apzhub/qep-production-protection";

import type { PlatformApiRequestContext } from "../auth/with-platform-api-auth";
import { PlatformApiHttpError } from "../errors";
import { jsonDataResponse } from "../response";
import {
  qepProductionAuthorisationGrantBodySchema,
  qepProductionAuthorisationRevokeBodySchema,
} from "../schemas/qep-production-protection";
import { productionProtectionActorFromAuthenticatedContext } from "@/lib/qep/production-protection-actor";
import { createRequestProductionProtectionService } from "@/lib/qep/production-protection-runtime";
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

function mapProductionProtectionError(error: unknown): never {
  if (error instanceof PlatformApiHttpError) throw error;
  const message = error instanceof Error ? error.message : String(error);
  if (
    message === "production_protection.not_found" ||
    message === "production_protection.environment_unproven" ||
    message === "production_protection.not_associated" ||
    message === "production_protection.application_not_found" ||
    message === "production_protection.id_invalid"
  ) {
    throw new PlatformApiHttpError(404, {
      code: "NOT_FOUND",
      message: PUBLIC_NOT_FOUND_MESSAGE,
    });
  }
  if (
    message === "production_protection.authorisation_required" ||
    message === "production_protection.expired" ||
    message === "production_protection.consumed" ||
    message === "production_protection.revoked"
  ) {
    throw new PlatformApiHttpError(403, {
      code: "FORBIDDEN",
      message: "Production authorisation is required",
    });
  }
  if (
    message === "production_protection.ai_cannot_grant" ||
    message === "production_protection.permission_required" ||
    message === "production_protection.tenant.isolated" ||
    message === "production_protection.actor.mismatch"
  ) {
    throw new PlatformApiHttpError(403, {
      code: "FORBIDDEN",
      message: "Missing permission",
    });
  }
  if (message === "production_protection.not_open") {
    throw new PlatformApiHttpError(409, {
      code: "CONFLICT",
      message: "Production authorisation is not open",
    });
  }
  throw new PlatformApiHttpError(400, {
    code: "VALIDATION_FAILED",
    message: "Invalid production authorisation request",
  });
}

async function parseBody<T>(request: NextRequest, schema: ZodType<T>): Promise<T> {
  const raw = (await request.json().catch(() => ({}))) as unknown;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Invalid production authorisation request",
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
): Promise<{ readonly tenantId: string }> {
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
  return { tenantId };
}

function serviceFor(context: PlatformApiRequestContext) {
  return createRequestProductionProtectionService(
    productionProtectionActorFromAuthenticatedContext(context),
  );
}

export async function handleListProductionAuthorisations(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.production.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    const items = await serviceFor(context).list(tenantId, applicationId);
    return jsonDataResponse({ items }, context.tracing);
  } catch (error) {
    mapProductionProtectionError(error);
  }
}

export async function handleGrantProductionAuthorisation(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.production.authorise");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(request, qepProductionAuthorisationGrantBodySchema);
  const actor = productionProtectionActorFromAuthenticatedContext(context);
  try {
    const item = await serviceFor(context).grant({
      tenantId,
      applicationId,
      actorId: actor.actorId,
      applicationEnvironmentId: body.applicationEnvironmentId,
      ...(body.expiresAt ? { expiresAt: body.expiresAt } : {}),
      ...(body.note ? { note: body.note } : {}),
      correlationId: context.tracing.correlationId,
    });
    return jsonDataResponse({ item }, context.tracing, { status: 201 });
  } catch (error) {
    mapProductionProtectionError(error);
  }
}

export async function handleGetProductionAuthorisation(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.production.read");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const authorisationId = requireParam(params, "authorisationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  try {
    asProductionAuthorisationId(authorisationId);
    const item = await serviceFor(context).get(
      tenantId,
      applicationId,
      authorisationId,
    );
    return jsonDataResponse({ item }, context.tracing);
  } catch (error) {
    mapProductionProtectionError(error);
  }
}

export async function handleRevokeProductionAuthorisation(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.production.authorise");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const authorisationId = requireParam(params, "authorisationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(request, qepProductionAuthorisationRevokeBodySchema);
  const actor = productionProtectionActorFromAuthenticatedContext(context);
  try {
    const item = await serviceFor(context).revoke({
      tenantId,
      applicationId,
      actorId: actor.actorId,
      authorisationId,
      ...(body.revokeNote ? { revokeNote: body.revokeNote } : {}),
      correlationId: context.tracing.correlationId,
    });
    return jsonDataResponse({ item }, context.tracing);
  } catch (error) {
    mapProductionProtectionError(error);
  }
}
