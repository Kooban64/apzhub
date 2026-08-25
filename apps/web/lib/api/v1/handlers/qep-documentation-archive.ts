/**
 * AB-02.2-C — Application-child archive inspect/select.
 * Temporary quarantine is the inspection session. Selected members go to Documents.
 */
import type { NextRequest } from "next/server";
import type { ZodType } from "zod";

import {
  INGEST_ERROR_CODES,
  QEP_ARCHIVE_MAX_COMPRESSED_BYTES,
  isApplicationBaselineIngestError,
  originalFilename,
} from "@apzhub/qep-application-baseline";

import type { PlatformApiRequestContext } from "../auth/with-platform-api-auth";
import { PlatformApiHttpError } from "../errors";
import { jsonDataResponse } from "../response";
import { qepApplicationBaselineArchiveCommitBodySchema } from "../schemas/qep-application-baseline";
import { baselineActorFromAuthenticatedContext } from "@/lib/qep/application-baseline-actor";
import {
  commitArchiveInspectionForRequest,
  inspectArchiveForRequest,
} from "@/lib/qep/application-baseline-runtime";
import { getApplicationService } from "@/lib/qep/application-runtime";
import {
  isApplicationInScope,
  resolveQepApplicationScope,
} from "@/lib/qep/application-scope";
import { requireQepPermission, sessionTenantId } from "./require-qep-permission";

type RouteContext = { params: Promise<Record<string, string>> };

const PUBLIC_NOT_FOUND_MESSAGE = "Not found";

async function readUploadBytes(file: File): Promise<Uint8Array> {
  if (typeof file.arrayBuffer === "function") {
    return new Uint8Array(await file.arrayBuffer());
  }
  throw new PlatformApiHttpError(400, {
    code: "VALIDATION_FAILED",
    message: "Unable to read uploaded file.",
  });
}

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
      message: "Invalid archive selection request",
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

function mapArchiveError(error: unknown): never {
  if (isApplicationBaselineIngestError(error)) {
    if (error.code === INGEST_ERROR_CODES.oversize) {
      throw new PlatformApiHttpError(413, {
        code: "PAYLOAD_TOO_LARGE",
        message: "Archive exceeds the compressed size limit",
      });
    }
    if (error.code === INGEST_ERROR_CODES.inspectionNotFound) {
      throw new PlatformApiHttpError(404, {
        code: "NOT_FOUND",
        message: PUBLIC_NOT_FOUND_MESSAGE,
      });
    }
    if (
      error.code === INGEST_ERROR_CODES.captureFailed ||
      error.code === INGEST_ERROR_CODES.documentsUnavailable
    ) {
      throw new PlatformApiHttpError(503, {
        code: "TEMPORARY_FAILURE",
        message: "Document storage is temporarily unavailable",
      });
    }
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Archive ingest request was rejected",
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
    message: "Archive ingest request was rejected",
  });
}

export async function handleInspectApplicationDocumentationArchive(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("multipart/form-data")) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Archive inspect requires multipart/form-data with a file field.",
    });
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Unable to parse multipart upload body.",
    });
  }
  const fileEntry = form.get("file") ?? form.get("archive");
  if (!(fileEntry instanceof File)) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Multipart field 'file' is required.",
    });
  }
  if (fileEntry.size > QEP_ARCHIVE_MAX_COMPRESSED_BYTES) {
    throw new PlatformApiHttpError(413, {
      code: "PAYLOAD_TOO_LARGE",
      message: "Archive exceeds the compressed size limit",
    });
  }

  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const result = await inspectArchiveForRequest(actor, {
      tenantId,
      applicationId,
      actorId: actor.actorId,
      correlationId: context.tracing.correlationId,
      filename: originalFilename(fileEntry.name),
      bytes: await readUploadBytes(fileEntry),
    });
    return jsonDataResponse(
      {
        inspectionId: result.inspectionId,
        state: result.state,
        archivePersisted: false,
        malwareScanning: false,
        structuralInspection: result.manifest.structuralInspection,
        archive: {
          filename: result.manifest.filename,
          format: result.manifest.format,
          compressedBytes: result.manifest.compressedBytes,
          checksumHex: result.manifest.checksumHex,
        },
        members: result.manifest.members,
        summary: result.manifest.summary,
      },
      context.tracing,
      { status: 201 },
    );
  } catch (error) {
    mapArchiveError(error);
  }
}

export async function handleCommitApplicationDocumentationArchive(
  request: NextRequest,
  context: PlatformApiRequestContext,
  routeContext?: RouteContext,
) {
  requireQepPermission(context, "qep.baseline.draft");
  const params = await routeContext?.params;
  const applicationId = requireParam(params, "applicationId");
  const inspectionId = requireParam(params, "inspectionId");
  const { tenantId } = await requireAccessibleApplication(context, applicationId);
  const body = await parseBody(request, qepApplicationBaselineArchiveCommitBodySchema);
  const actor = baselineActorFromAuthenticatedContext(context);
  try {
    const result = await commitArchiveInspectionForRequest(actor, {
      tenantId,
      applicationId,
      actorId: actor.actorId,
      correlationId: context.tracing.correlationId,
      inspectionId,
      ...(body.memberPaths ? { memberPaths: body.memberPaths } : {}),
    });
    return jsonDataResponse(
      {
        inspectionId: result.inspectionId,
        state: result.state,
        archivePersisted: false,
        malwareScanning: false,
        members: result.members.map((member) => ({
          path: member.path,
          outcome: member.outcome,
          ...(member.exclusionOverridden ? { exclusionOverridden: true } : {}),
          ...(member.reason ? { reason: member.reason } : {}),
          ...(member.item
            ? {
                item: {
                  id: member.item.id,
                  authority: member.item.authority,
                  origin: member.item.origin,
                  locator: member.item.locator,
                  claims: member.item.claims,
                },
              }
            : {}),
        })),
        baselineVersion: result.baselineVersion
          ? {
              id: result.baselineVersion.id,
              status: result.baselineVersion.status,
              createdDraft: result.createdDraft,
            }
          : null,
      },
      context.tracing,
      {
        status:
          result.state === "failed" ? 400 : result.state === "partial" ? 207 : 200,
      },
    );
  } catch (error) {
    mapArchiveError(error);
  }
}
