import { ApplicationBaselineIngestError, INGEST_ERROR_CODES } from "./errors";
import { resolveArchiveLimits, type ArchiveLimits } from "./archive-limits";
import { assessArchiveMemberPath, isArchiveFilename } from "./archive-paths";
import { extractTarMember, gunzipBounded, listTarMembers } from "./archive-tar";
import { extractZipMember, listZipMembers } from "./archive-zip";
import { matchDefaultExclusionPolicy } from "./exclusion-policy";
import { inspectSingleFile, resolveAllowedMimeType, sha256Hex } from "./inspect";

export type ArchiveFormat = "zip" | "tar.gz" | "tar";

export type ArchiveMemberOutcome =
  "included" | "excluded" | "duplicate" | "unsupported" | "failed" | "quarantined";

export type ArchiveMemberManifest = {
  readonly path: string;
  readonly outcome: ArchiveMemberOutcome;
  readonly reason?: string;
  readonly byteLength?: number;
  readonly checksumHex?: string;
  readonly mimeType?: string;
  readonly exclusionOverridable?: boolean;
};

export type ArchiveInspectionManifest = {
  readonly format: ArchiveFormat;
  readonly filename: string;
  readonly compressedBytes: number;
  readonly checksumHex: string;
  readonly structuralInspection: "passed";
  readonly malwareScanning: false;
  readonly members: readonly ArchiveMemberManifest[];
  readonly summary: {
    readonly included: number;
    readonly excluded: number;
    readonly duplicate: number;
    readonly unsupported: number;
    readonly failed: number;
    readonly quarantined: number;
  };
};

type ExtractableMember = {
  readonly path: string;
  readonly claimedSize: number;
  extract(maxBytes: number): Uint8Array;
};

function detectArchiveFormat(filename: string, bytes: Uint8Array): ArchiveFormat {
  const lower = filename.replace(/\\/g, "/").toLowerCase();
  if (bytes.byteLength >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
    return "tar.gz";
  }
  if (
    bytes.byteLength >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07)
  ) {
    return "zip";
  }
  if (
    bytes.byteLength > 262 &&
    new TextDecoder("utf-8", { fatal: false }).decode(bytes.subarray(257, 262)) ===
      "ustar"
  ) {
    return "tar";
  }
  if (lower.endsWith(".zip")) {
    return "zip";
  }
  if (lower.endsWith(".tar.gz") || lower.endsWith(".tgz")) {
    return "tar.gz";
  }
  if (lower.endsWith(".tar")) {
    return "tar";
  }
  throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveNotAuthorised);
}

function countSummary(
  members: readonly ArchiveMemberManifest[],
): ArchiveInspectionManifest["summary"] {
  const summary = {
    included: 0,
    excluded: 0,
    duplicate: 0,
    unsupported: 0,
    failed: 0,
    quarantined: 0,
  };
  for (const member of members) {
    summary[member.outcome] += 1;
  }
  return summary;
}

function listExtractableMembers(
  format: ArchiveFormat,
  bytes: Uint8Array,
  limits: ArchiveLimits,
): { readonly expandedBytes: number; readonly members: readonly ExtractableMember[] } {
  if (format === "zip") {
    const listed = listZipMembers(bytes);
    const files: ExtractableMember[] = [];
    let expandedBytes = 0;
    for (const member of listed) {
      if (member.directory) {
        continue;
      }
      if (member.encrypted) {
        throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveEncrypted);
      }
      if (member.symlink) {
        throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveLinkEscape);
      }
      const path = assessArchiveMemberPath(member.name, limits);
      if (!path.ok) {
        throw new ApplicationBaselineIngestError(
          path.code === "absolute_path"
            ? INGEST_ERROR_CODES.archiveUnsafePath
            : path.code === "link_escape"
              ? INGEST_ERROR_CODES.archiveLinkEscape
              : path.code === "excessive_nesting"
                ? INGEST_ERROR_CODES.archiveMemberLimit
                : INGEST_ERROR_CODES.archiveUnsafePath,
        );
      }
      expandedBytes += member.uncompressedSize;
      files.push({
        path: path.path,
        claimedSize: member.uncompressedSize,
        extract: (maxBytes) => extractZipMember(bytes, member, maxBytes),
      });
    }
    return { expandedBytes, members: files };
  }

  const tarBytes =
    format === "tar.gz" ? gunzipBounded(bytes, limits.maxExpandedBytes) : bytes;
  const listed = listTarMembers(tarBytes);
  const files: ExtractableMember[] = [];
  let expandedBytes = 0;
  for (const member of listed) {
    if (member.directory) {
      continue;
    }
    if (member.symlink || member.hardlink) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveLinkEscape);
    }
    const path = assessArchiveMemberPath(member.name, limits);
    if (!path.ok) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveUnsafePath);
    }
    expandedBytes += member.size;
    files.push({
      path: path.path,
      claimedSize: member.size,
      extract: (maxBytes) => extractTarMember(tarBytes, member, maxBytes),
    });
  }
  return { expandedBytes, members: files };
}

export function inspectArchive(input: {
  readonly filename: string;
  readonly bytes: Uint8Array;
  readonly limits?: Partial<ArchiveLimits>;
  readonly existingChecksums?: ReadonlySet<string>;
}): ArchiveInspectionManifest {
  const limits = resolveArchiveLimits(input.limits);
  const filename = input.filename.replace(/\\/g, "/").split("/").pop() || "archive";
  if (input.bytes.byteLength <= 0) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.empty);
  }
  if (input.bytes.byteLength > limits.maxCompressedBytes) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.oversize);
  }
  const format = detectArchiveFormat(filename, input.bytes);
  const listed = listExtractableMembers(format, input.bytes, limits);
  if (listed.members.length > limits.maxMemberCount) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveMemberLimit);
  }
  if (listed.expandedBytes > limits.maxExpandedBytes) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveExpandedLimit);
  }
  if (
    listed.expandedBytes >= limits.bombFloorBytes &&
    listed.expandedBytes > input.bytes.byteLength * limits.maxCompressionRatio
  ) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveBomb);
  }

  const members: ArchiveMemberManifest[] = [];
  const seenHashes = new Map<string, string>();
  for (const file of listed.members) {
    const exclusion = matchDefaultExclusionPolicy(file.path);
    if (exclusion.excluded) {
      members.push({
        path: file.path,
        outcome: "excluded",
        reason: exclusion.reason,
        byteLength: file.claimedSize,
        exclusionOverridable: true,
      });
      continue;
    }
    if (isArchiveFilename(file.path)) {
      members.push({
        path: file.path,
        outcome: "unsupported",
        reason: INGEST_ERROR_CODES.archiveNotAuthorised,
        byteLength: file.claimedSize,
      });
      continue;
    }
    if (!resolveAllowedMimeType(file.path, undefined)) {
      members.push({
        path: file.path,
        outcome: "unsupported",
        reason: INGEST_ERROR_CODES.unsupportedMime,
        byteLength: file.claimedSize,
      });
      continue;
    }
    if (file.claimedSize > limits.maxMemberBytes) {
      members.push({
        path: file.path,
        outcome: "failed",
        reason: INGEST_ERROR_CODES.oversize,
        byteLength: file.claimedSize,
      });
      continue;
    }
    try {
      const extracted = file.extract(limits.maxMemberBytes);
      const inspection = inspectSingleFile({
        filename: file.path,
        bytes: extracted,
        maxBytes: limits.maxMemberBytes,
      });
      if (inspection.status === "quarantined") {
        members.push({
          path: file.path,
          outcome: "quarantined",
          reason: inspection.reason,
          byteLength: extracted.byteLength,
        });
        continue;
      }
      if (inspection.status !== "released") {
        members.push({
          path: file.path,
          outcome:
            inspection.code === INGEST_ERROR_CODES.unsupportedMime
              ? "unsupported"
              : inspection.code === INGEST_ERROR_CODES.excluded
                ? "excluded"
                : "failed",
          reason: inspection.code,
          byteLength: extracted.byteLength,
        });
        continue;
      }
      const duplicateOf = seenHashes.get(inspection.checksumHex);
      const existing = input.existingChecksums?.has(inspection.checksumHex);
      if (duplicateOf || existing) {
        members.push({
          path: file.path,
          outcome: "duplicate",
          reason: duplicateOf
            ? `archive_duplicate:${duplicateOf}`
            : "application_duplicate",
          byteLength: inspection.byteLength,
          checksumHex: inspection.checksumHex,
          mimeType: inspection.mimeType,
        });
        continue;
      }
      seenHashes.set(inspection.checksumHex, file.path);
      members.push({
        path: file.path,
        outcome: "included",
        byteLength: inspection.byteLength,
        checksumHex: inspection.checksumHex,
        mimeType: inspection.mimeType,
      });
    } catch (error) {
      const reason =
        error instanceof ApplicationBaselineIngestError
          ? error.code
          : INGEST_ERROR_CODES.archiveMalformed;
      members.push({
        path: file.path,
        outcome: "failed",
        reason,
        byteLength: file.claimedSize,
      });
    }
  }

  return {
    format,
    filename,
    compressedBytes: input.bytes.byteLength,
    checksumHex: sha256Hex(input.bytes),
    structuralInspection: "passed",
    malwareScanning: false,
    members,
    summary: countSummary(members),
  };
}

export function extractArchiveMemberBytes(input: {
  readonly format: ArchiveFormat;
  readonly bytes: Uint8Array;
  readonly memberPath: string;
  readonly limits?: Partial<ArchiveLimits>;
}): Uint8Array {
  const limits = resolveArchiveLimits(input.limits);
  const listed = listExtractableMembers(input.format, input.bytes, limits);
  const member = listed.members.find((entry) => entry.path === input.memberPath);
  if (!member) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveMalformed);
  }
  return member.extract(limits.maxMemberBytes);
}
