/**
 * AB-02.2-B — metadata-only lookup of an existing Platform Document version.
 * Never copies bytes. Never calls storeContent or readContent.
 */
import { asDocumentId, asDocumentVersionId } from "@apzhub/document-contracts";
import {
  isPlatformServiceError,
  type PlatformServiceErrorCode,
} from "@apzhub/platform-service-contracts";
import type {
  PlatformDocumentVersionLookup,
  PlatformDocumentVersionLookupResult,
} from "@apzhub/qep-application-baseline";

import { getPlatformServiceGateway } from "@/lib/api/v1/gateway/bootstrap";

const DOCUMENT_LOOKUP_PERMISSIONS = ["document.read", "document.version.read"] as const;

const UNAVAILABLE_CODES: ReadonlySet<PlatformServiceErrorCode> = new Set([
  "TEMPORARY_FAILURE",
  "PROVIDER_UNAVAILABLE",
  "PROVIDER_CAPABILITY_UNSUPPORTED",
  "INTEGRATION_UNAVAILABLE",
  "PERSISTENCE_UNAVAILABLE",
  "CONFIGURATION_ERROR",
  "INTERNAL_ERROR",
]);

const NOT_FOUND_CODES: ReadonlySet<PlatformServiceErrorCode> = new Set([
  "NOT_FOUND",
  "PROVIDER_ENTITY_NOT_FOUND",
  "FORBIDDEN",
  "PERMISSION_DENIED",
  "POLICY_DENIED",
  "TENANT_MISMATCH",
  "ORGANISATION_MISMATCH",
  "INVALID_GLOBAL_ID",
]);

type LookupGateway = {
  readonly documents: {
    get(
      ctx: {
        tenantId: string;
        userId: string;
        correlationId: string;
        permissions: readonly string[];
        organisationId?: string;
      },
      documentId: ReturnType<typeof asDocumentId>,
    ): Promise<{
      readonly id: string;
      readonly tenantId: string;
      readonly title: string;
      readonly mimeType?: string;
    }>;
  };
  readonly documentVersions: {
    get(
      ctx: {
        tenantId: string;
        userId: string;
        correlationId: string;
        permissions: readonly string[];
        organisationId?: string;
      },
      documentId: ReturnType<typeof asDocumentId>,
      versionId: ReturnType<typeof asDocumentVersionId>,
    ): Promise<{
      readonly id: string;
      readonly documentId: string;
      readonly tenantId: string;
      readonly checksumHex: string;
      readonly checksumAlgorithm: string;
      readonly mimeType: string;
      readonly displayFilename?: string;
    }>;
  };
};

export function classifyPlatformDocumentLookupError(
  error: unknown,
): "not_found" | "unavailable" {
  if (isPlatformServiceError(error)) {
    if (NOT_FOUND_CODES.has(error.code)) {
      return "not_found";
    }
    if (UNAVAILABLE_CODES.has(error.code) || error.category === "temporary_failure") {
      return "unavailable";
    }
    if (error.category === "authorization" || error.category === "not_found") {
      return "not_found";
    }
    return "unavailable";
  }
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = String((error as { code: unknown }).code);
    if (code === "not_found" || code === "forbidden") {
      return "not_found";
    }
  }
  const message = error instanceof Error ? error.message : String(error);
  if (/not found|forbidden|invalid platform identifier/i.test(message)) {
    return "not_found";
  }
  return "unavailable";
}

export function createGatewayPlatformDocumentVersionLookup(
  gatewayFactory: () => Promise<LookupGateway> = getPlatformServiceGateway,
): PlatformDocumentVersionLookup {
  return {
    async resolve(input): Promise<PlatformDocumentVersionLookupResult> {
      let documentId;
      let versionId;
      try {
        documentId = asDocumentId(input.documentId);
        versionId = asDocumentVersionId(input.versionId);
      } catch {
        return { status: "not_found" };
      }

      const ctx = {
        tenantId: input.tenantId,
        userId: input.userId,
        correlationId: input.correlationId,
        ...(input.organisationId ? { organisationId: input.organisationId } : {}),
        permissions: [...DOCUMENT_LOOKUP_PERMISSIONS],
      };

      try {
        const gateway = await gatewayFactory();
        const document = await gateway.documents.get(ctx, documentId);
        if (document.tenantId !== input.tenantId || document.id !== input.documentId) {
          return { status: "not_found" };
        }
        const version = await gateway.documentVersions.get(ctx, documentId, versionId);
        if (
          version.tenantId !== input.tenantId ||
          version.documentId !== input.documentId ||
          version.id !== input.versionId ||
          version.checksumAlgorithm !== "sha256" ||
          !version.checksumHex.trim()
        ) {
          return { status: "not_found" };
        }
        return {
          status: "verified",
          identity: {
            documentId: version.documentId,
            versionId: version.id,
            checksumHex: version.checksumHex.trim().toLowerCase(),
            checksumAlgorithm: "sha256",
            title: document.title,
            mimeType: version.mimeType,
            ...(version.displayFilename
              ? { displayFilename: version.displayFilename }
              : {}),
          },
        };
      } catch (error) {
        return { status: classifyPlatformDocumentLookupError(error) };
      }
    },
  };
}

/** Default gateway-backed lookup used by governed document content reads. */
export function getPlatformDocumentVersionLookup(): PlatformDocumentVersionLookup {
  return createGatewayPlatformDocumentVersionLookup();
}
