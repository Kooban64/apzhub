/**
 * AB-02.2-A — Application-child single-file governed ingest.
 * No customer UI. Delegates authority to frozen qep-application-baseline.
 */
import type { NextRequest } from "next/server";

import {
  INGEST_ERROR_CODES,
  QEP_SINGLE_FILE_MAX_BYTES,
  isApplicationBaselineIngestError,
  originalFilename,
} from "@apzhub/qep-application-baseline";

import type { PlatformApiRequestContext } from "../auth/with-platform-api-auth";
import { PlatformApiHttpError } from "../errors";
import { jsonDataResponse } from "../response";
import { baselineActorFromAuthenticatedContext } from "@/lib/qep/application-baseline-actor";
import { ingestSingleFileForRequest } from "@/lib/qep/application-baseline-runtime";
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

function mapIngestError(error: unknown): never {
  if (isApplicationBaselineIngestError(error)) {
    if (error.code === INGEST_ERROR_CODES.unsupportedMime) {
      throw new PlatformApiHttpError(415, {
        code: "UNSUPPORTED_MEDIA_TYPE",
        message: "Unsupported document type",
      });
    }
    if (error.code === INGEST_ERROR_CODES.oversize) {
      throw new PlatformApiHttpError(413, {
        code: "PAYLOAD_TOO_LARGE",
        message: "Uploaded file exceeds the ingest size limit",
      });
    }
    if (error.code === INGEST_ERROR_CODES.excluded) {
      throw new PlatformApiHttpError(422, {
        code: "INGEST_EXCLUDED",
        message: "File is excluded by the default exclusion policy",
      });
    }
    if (
      error.code === INGEST_ERROR_CODES.quarantined ||
      error.code === INGEST_ERROR_CODES.notReleased
    ) {
      throw new PlatformApiHttpError(409, {
        code: "INGEST_NOT_RELEASED",
        message: "Uninspected content cannot become documentation",
      });
    }
    if (error.code === INGEST_ERROR_CODES.captureFailed) {
      throw new PlatformApiHttpError(503, {
        code: "TEMPORARY_FAILURE",
        message: "Document storage is temporarily unavailable",
      });
    }
    if (error.code === INGEST_ERROR_CODES.archiveNotAuthorised) {
      throw new PlatformApiHttpError(400, {
        code: "VALIDATION_FAILED",
        message: "Archive ingest is not authorised in this slice",
      });
    }
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Ingest request was rejected",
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
    message: "Ingest request was rejected",
  });
}

export async function handleIngestApplicationDocumentationFile(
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
      message: "Single-file ingest requires multipart/form-data with a file field.",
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

  const fileEntry = form.get("file") ?? form.get("document");
  if (!(fileEntry instanceof File)) {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "Multipart field 'file' is required.",
    });
  }
  if (fileEntry.size > QEP_SINGLE_FILE_MAX_BYTES) {
    throw new PlatformApiHttpError(413, {
      code: "PAYLOAD_TOO_LARGE",
      message: "Uploaded file exceeds the ingest size limit",
    });
  }

  const overrideField = form.get("overrideDefaultExclusion");
  const kindField = form.get("kind");
  const actor = baselineActorFromAuthenticatedContext(context);
  const bytes = new Uint8Array(await readUploadBytes(fileEntry));

  try {
    const result = await ingestSingleFileForRequest(actor, {
      tenantId,
      applicationId,
      actorId: actor.actorId,
      correlationId: context.tracing.correlationId,
      filename: originalFilename(fileEntry.name),
      declaredMimeType: fileEntry.type || undefined,
      bytes,
      ...(typeof overrideField === "string" && overrideField === "true"
        ? { overrideDefaultExclusion: true }
        : {}),
      ...(typeof kindField === "string" && kindField.trim()
        ? { kindHint: kindField.trim() }
        : {}),
    });

    return jsonDataResponse(
      {
        outcome: result.outcome,
        inspection: {
          status: result.inspection.status,
          filename: result.inspection.filename,
          mimeType: result.inspection.mimeType,
          byteLength: result.inspection.byteLength,
          checksumAlgorithm: result.inspection.checksumAlgorithm,
          checksumHex: result.inspection.checksumHex,
        },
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
        malwareScanning: false,
      },
      context.tracing,
      { status: result.outcome === "registered" ? 201 : 200 },
    );
  } catch (error) {
    mapIngestError(error);
  }
}
