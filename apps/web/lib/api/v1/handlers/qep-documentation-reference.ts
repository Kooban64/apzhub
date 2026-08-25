/**
 * AB-02.2-B — Application-child existing Platform Document reference.
 * Pins a specific Documents version. Does not copy bytes or accept Baselines.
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
import { qepApplicationBaselineReferenceExistingDocumentBodySchema } from "../schemas/qep-application-baseline";
import { baselineActorFromAuthenticatedContext } from "@/lib/qep/application-baseline-actor";
import { referenceExistingPlatformDocumentForRequest } from "@/lib/qep/application-baseline-runtime";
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
      message: "Invalid documentation reference request",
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

function mapReferenceError(error: unknown): never {
  if (isApplicationBaselineIngestError(error)) {
    if (error.code === INGEST_ERROR_CODES.documentsUnavailable) {
      throw new PlatformApiHttpError(503, {
        code: "TEMPORARY_FAILURE",
        message: "Document storage is temporarily unavailable",
      });
    }
    if (error.code === INGEST_ERROR_CODES.documentsNotFound) {
      throw new PlatformApiHttpError(404, {
        code: "NOT_FOUND",
        message: PUBLIC_NOT_FOUND_MESSAGE,
      });
    }
    if (
      error.code === INGEST_ERROR_CODES.hashMismatch ||
      error.code === INGEST_ERROR_CODES.liveFollow ||
      error.code === INGEST_ERROR_CODES.versionRequired
    ) {
      throw new PlatformApiHttpError(400, {
        code: "VALIDATION_FAILED",
        message: "Invalid documentation reference request",
      });
    }
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Documentation reference was rejected",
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
    message: "Documentation reference was rejected",
  });
}

export async function handleReferenceExistingApplicationDocumentation(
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
    qepApplicationBaselineReferenceExistingDocumentBodySchema,
  );
  const actor = baselineActorFromAuthenticatedContext(context);

  try {
    const result = await referenceExistingPlatformDocumentForRequest(actor, {
      tenantId,
      applicationId,
      actorId: actor.actorId,
      correlationId: context.tracing.correlationId,
      documentId: body.documentId,
      versionId: body.versionId,
      ...(body.kind ? { kindHint: body.kind } : {}),
      ...(body.integrity?.hex ? { claimedChecksumHex: body.integrity.hex } : {}),
    });

    return jsonDataResponse(
      {
        outcome: result.outcome,
        copied: false,
        item: {
          id: result.item.id,
          authority: result.item.authority,
          kind: result.item.kind,
          origin: result.item.origin,
          locator: result.item.locator,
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
    mapReferenceError(error);
  }
}
