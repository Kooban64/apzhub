/**
 * AB-02.2-D — Application-child governed external reference registration.
 * Records locator identity without fetching content or accepting Baselines.
 */
import type { NextRequest } from "next/server";
import type { ZodType } from "zod";

import {
  INGEST_ERROR_CODES,
  isApplicationBaselineIngestError,
} from "@apzhub/qep-application-baseline";

import type { PlatformApiRequestContext } from "../auth/with-platform-api-auth";
import { PlatformApiHttpError } from "../errors";
import { jsonDataResponse } from "../response";
import { qepApplicationBaselineExternalReferenceBodySchema } from "../schemas/qep-application-baseline";
import { baselineActorFromAuthenticatedContext } from "@/lib/qep/application-baseline-actor";
import { registerExternalReferenceForRequest } from "@/lib/qep/application-baseline-runtime";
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

async function parseBody<T>(request: NextRequest, schema: ZodType<T>): Promise<T> {
  const raw = (await request.json().catch(() => ({}))) as unknown;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Invalid external documentation reference request",
    });
  }
  return parsed.data;
}

async function requireAccessibleApplication(
  context: PlatformApiRequestContext,
  applicationId: string,
): Promise<{ readonly tenantId: string }> {
  const tenantId = sessionTenantId(context);
  const scope = resolveQepApplicationScope(context.serviceContext.permissions);
  if (!isApplicationInScope(applicationId, scope)) {
    throw new PlatformApiHttpError(404, {
      code: "NOT_FOUND",
      message: PUBLIC_NOT_FOUND_MESSAGE,
    });
  }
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

function mapExternalReferenceError(error: unknown): never {
  if (isApplicationBaselineIngestError(error)) {
    if (
      error.code === INGEST_ERROR_CODES.externalCredentials ||
      error.code === INGEST_ERROR_CODES.externalUnsafeLocator ||
      error.code === INGEST_ERROR_CODES.externalInvalidLocator ||
      error.code === INGEST_ERROR_CODES.externalHashInvalid ||
      error.code === INGEST_ERROR_CODES.liveFollow
    ) {
      throw new PlatformApiHttpError(400, {
        code: "VALIDATION_FAILED",
        message: "Invalid external documentation reference request",
      });
    }
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "External documentation reference was rejected",
    });
  }

  const message = error instanceof Error ? error.message : String(error);
  if (
    message === "application.not_found" ||
    message === "application_baseline.application.not_found" ||
    message === "application_baseline.application.isolated" ||
    message === "application_baseline.tenant.isolated"
  ) {
    throw new PlatformApiHttpError(404, {
      code: "NOT_FOUND",
      message: PUBLIC_NOT_FOUND_MESSAGE,
    });
  }
  if (message === "application_baseline.permission_required") {
    throw new PlatformApiHttpError(403, {
      code: "FORBIDDEN",
      message: "Missing permission",
    });
  }
  throw new PlatformApiHttpError(400, {
    code: "VALIDATION_FAILED",
    message: "External documentation reference was rejected",
  });
}

export async function handleRegisterApplicationExternalDocumentationReference(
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
    qepApplicationBaselineExternalReferenceBodySchema,
  );
  const actor = baselineActorFromAuthenticatedContext(context);

  try {
    const result = await registerExternalReferenceForRequest(actor, {
      tenantId,
      applicationId,
      actorId: actor.actorId,
      correlationId: context.tracing.correlationId,
      system: body.system,
      reference: body.reference,
      ...(body.displayName ? { displayName: body.displayName } : {}),
      ...(body.kind ? { kindHint: body.kind } : {}),
      ...(body.revision ? { revision: body.revision } : {}),
      ...(body.integrity ? { integrity: body.integrity } : {}),
    });

    return jsonDataResponse(
      {
        outcome: result.outcome,
        fetched: false,
        contentInspected: false,
        contentMatched: false,
        pinClass: result.pinClass,
        mutable: result.mutable,
        item: {
          id: result.item.id,
          authority: result.item.authority,
          kind: result.item.kind,
          origin: result.item.origin,
          locator: result.item.locator,
          claims: result.item.claims,
          provenance: result.item.provenance,
        },
        baselineVersion: {
          id: result.baselineVersion.id,
          status: result.baselineVersion.status,
          createdDraft: result.createdDraft,
        },
        documentationSet: {
          id: result.documentationSet.id,
          memberCount: result.documentationSet.members.length,
        },
      },
      context.tracing,
      { status: result.outcome === "registered" ? 201 : 200 },
    );
  } catch (error) {
    mapExternalReferenceError(error);
  }
}
