import { QEP_SINGLE_FILE_MAX_BYTES } from "./inspect";

/** Compressed archive envelope for in-request inspect (Constitution 012 bound). */
export const QEP_ARCHIVE_MAX_COMPRESSED_BYTES = QEP_SINGLE_FILE_MAX_BYTES;

/** Uncompressed total cap from the frozen AB-02.2 design. */
export const QEP_ARCHIVE_MAX_EXPANDED_BYTES = 256 * 1024 * 1024;

export const QEP_ARCHIVE_MAX_MEMBER_BYTES = QEP_SINGLE_FILE_MAX_BYTES;

export const QEP_ARCHIVE_MAX_MEMBER_COUNT = 256;

export const QEP_ARCHIVE_MAX_PATH_DEPTH = 16;

/** High ratio is only treated as a bomb above this expanded floor. */
export const QEP_ARCHIVE_BOMB_FLOOR_BYTES = 1024 * 1024;

export const QEP_ARCHIVE_MAX_COMPRESSION_RATIO = 100;

export const QEP_ARCHIVE_INSPECTION_TTL_MS = 24 * 60 * 60 * 1000;

export type ArchiveLimits = {
  readonly maxCompressedBytes: number;
  readonly maxExpandedBytes: number;
  readonly maxMemberBytes: number;
  readonly maxMemberCount: number;
  readonly maxPathDepth: number;
  readonly maxCompressionRatio: number;
  readonly bombFloorBytes: number;
};

export const DEFAULT_ARCHIVE_LIMITS: ArchiveLimits = {
  maxCompressedBytes: QEP_ARCHIVE_MAX_COMPRESSED_BYTES,
  maxExpandedBytes: QEP_ARCHIVE_MAX_EXPANDED_BYTES,
  maxMemberBytes: QEP_ARCHIVE_MAX_MEMBER_BYTES,
  maxMemberCount: QEP_ARCHIVE_MAX_MEMBER_COUNT,
  maxPathDepth: QEP_ARCHIVE_MAX_PATH_DEPTH,
  maxCompressionRatio: QEP_ARCHIVE_MAX_COMPRESSION_RATIO,
  bombFloorBytes: QEP_ARCHIVE_BOMB_FLOOR_BYTES,
};

export function resolveArchiveLimits(
  overrides?: Partial<ArchiveLimits>,
): ArchiveLimits {
  return {
    ...DEFAULT_ARCHIVE_LIMITS,
    ...overrides,
  };
}
