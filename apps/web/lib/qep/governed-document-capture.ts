/**
 * AB-02.2-A — Documents capture through the Platform Service gateway.
 * QEP never calls storage providers. Bytes live in Platform Documents only.
 */
import type { ServiceRequestContext } from "@apzhub/platform-service-contracts";
import type {
  GovernedDocumentCapture,
  GovernedDocumentCaptureInput,
  GovernedDocumentCaptureResult,
} from "@apzhub/qep-application-baseline";

import { getPlatformServiceGateway } from "@/lib/api/v1/gateway/bootstrap";

/** Machinery grants held by the ingest Platform Service — not a user-facing accept. */
const DOCUMENT_CAPTURE_PERMISSIONS = [
  "document.create",
  "document.write",
  "document.storage.write",
  "document.version.create",
] as const;

function captureContext(input: GovernedDocumentCaptureInput): ServiceRequestContext {
  return {
    tenantId: input.tenantId,
    userId: input.userId,
    correlationId: input.correlationId,
    ...(input.organisationId ? { organisationId: input.organisationId } : {}),
    permissions: [...DOCUMENT_CAPTURE_PERMISSIONS],
  };
}

export function createGatewayGovernedDocumentCapture(): GovernedDocumentCapture {
  return {
    async capture(
      input: GovernedDocumentCaptureInput,
    ): Promise<GovernedDocumentCaptureResult> {
      const gateway = await getPlatformServiceGateway();
      const ctx = captureContext(input);
      const document = await gateway.documents.create(ctx, {
        title: input.title,
        mimeType: input.mimeType,
        byteLength: input.bytes.byteLength,
        documentType: "file",
      });
      const stored = await gateway.documentStorage.storeContent(ctx, {
        documentId: document.id,
        source: { kind: "bytes", bytes: input.bytes },
        mimeType: input.mimeType,
        displayFilename: input.displayFilename,
        declaredMimeType: input.mimeType,
        maxBytes: input.maxBytes,
      });
      return {
        documentId: document.id,
        versionId: stored.version.id,
        checksumHex: stored.version.checksumHex,
        checksumAlgorithm: "sha256",
        byteLength: stored.version.byteLength,
        mimeType: stored.version.mimeType,
        ...(stored.version.displayFilename
          ? { displayFilename: stored.version.displayFilename }
          : {}),
      };
    },
  };
}
