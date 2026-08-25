import { createHash } from "node:crypto";

import { ApplicationBaselineIngestError, INGEST_ERROR_CODES } from "./errors";
import { matchDefaultExclusionPolicy } from "./exclusion-policy";

/** Sync single-file cap for AB-02.2-A. Documents maxObjectBytes may be smaller. */
export const QEP_SINGLE_FILE_MAX_BYTES = 8 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "text/markdown",
  "text/x-markdown",
  "text/html",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/json",
  "application/yaml",
  "text/yaml",
  "application/x-yaml",
  "image/png",
  "image/svg+xml",
  "image/jpeg",
]);

const EXTENSION_MIME: Readonly<Record<string, string>> = {
  ".pdf": "application/pdf",
  ".md": "text/markdown",
  ".markdown": "text/markdown",
  ".html": "text/html",
  ".htm": "text/html",
  ".txt": "text/plain",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".json": "application/json",
  ".yaml": "application/yaml",
  ".yml": "application/yaml",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
};

const ARCHIVE_EXTENSIONS = new Set([".zip", ".tar", ".tgz", ".gz"]);

export type IngestInspectionReleased = {
  readonly status: "released";
  readonly filename: string;
  readonly mimeType: string;
  readonly byteLength: number;
  readonly checksumAlgorithm: "sha256";
  readonly checksumHex: string;
  readonly exclusionOverridden?: boolean;
};

export type IngestInspectionRejected = {
  readonly status: "rejected";
  readonly code: (typeof INGEST_ERROR_CODES)[keyof typeof INGEST_ERROR_CODES];
  readonly filename: string;
  readonly reason?: string;
};

export type IngestInspectionQuarantined = {
  readonly status: "quarantined";
  readonly filename: string;
  readonly reason: string;
};

export type IngestInspection =
  IngestInspectionReleased | IngestInspectionRejected | IngestInspectionQuarantined;

export function originalFilename(filename: string): string {
  const normalised = filename.replace(/\\/g, "/");
  const base = normalised
    .split("/")
    .filter((part) => part.length > 0)
    .pop();
  return base && base.length > 0 ? base : "document";
}

function extensionOf(filename: string): string {
  const base = originalFilename(filename).toLowerCase();
  const index = base.lastIndexOf(".");
  return index >= 0 ? base.slice(index) : "";
}

export function resolveAllowedMimeType(
  filename: string,
  declaredMimeType: string | undefined,
): string | undefined {
  const declared = declaredMimeType?.split(";")[0]?.trim().toLowerCase();
  if (declared && ALLOWED_MIME_TYPES.has(declared)) {
    return declared;
  }
  const fromExtension = EXTENSION_MIME[extensionOf(filename)];
  if (fromExtension) {
    return fromExtension;
  }
  return undefined;
}

export function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

export function inspectSingleFile(input: {
  readonly filename: string;
  readonly declaredMimeType?: string;
  readonly bytes: Uint8Array;
  readonly maxBytes?: number;
  readonly overrideDefaultExclusion?: boolean;
}): IngestInspection {
  const filename = originalFilename(input.filename);
  const ext = extensionOf(filename);
  if (ARCHIVE_EXTENSIONS.has(ext) || filename.toLowerCase().endsWith(".tar.gz")) {
    return {
      status: "rejected",
      code: INGEST_ERROR_CODES.archiveNotAuthorised,
      filename,
    };
  }
  if (input.bytes.byteLength <= 0) {
    return { status: "rejected", code: INGEST_ERROR_CODES.empty, filename };
  }
  const maxBytes = input.maxBytes ?? QEP_SINGLE_FILE_MAX_BYTES;
  if (input.bytes.byteLength > maxBytes) {
    return { status: "rejected", code: INGEST_ERROR_CODES.oversize, filename };
  }
  const mimeType = resolveAllowedMimeType(filename, input.declaredMimeType);
  if (!mimeType) {
    return {
      status: "rejected",
      code: INGEST_ERROR_CODES.unsupportedMime,
      filename,
    };
  }
  const exclusion = matchDefaultExclusionPolicy(input.filename);
  if (exclusion.excluded && !input.overrideDefaultExclusion) {
    return {
      status: "rejected",
      code: INGEST_ERROR_CODES.excluded,
      filename,
      reason: exclusion.reason,
    };
  }
  return {
    status: "released",
    filename,
    mimeType,
    byteLength: input.bytes.byteLength,
    checksumAlgorithm: "sha256",
    checksumHex: sha256Hex(input.bytes),
    ...(exclusion.excluded && input.overrideDefaultExclusion
      ? { exclusionOverridden: true }
      : {}),
  };
}

export function assertInspectionReleased(
  inspection: IngestInspection,
): asserts inspection is IngestInspectionReleased {
  if (inspection.status === "quarantined") {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.quarantined);
  }
  if (inspection.status !== "released") {
    throw new ApplicationBaselineIngestError(inspection.code);
  }
}

/** D10: quarantined / uninspected material is never usable Item content. */
export function inspectionPermitsDocumentationUse(
  inspection: IngestInspection,
): boolean {
  return inspection.status === "released";
}
