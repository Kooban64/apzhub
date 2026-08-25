export const INGEST_ERROR_CODES = {
  unsupportedMime: "application_baseline.ingest.unsupported_mime",
  oversize: "application_baseline.ingest.oversize",
  empty: "application_baseline.ingest.empty",
  excluded: "application_baseline.ingest.excluded",
  notReleased: "application_baseline.ingest.not_released",
  quarantined: "application_baseline.ingest.quarantined",
  captureFailed: "application_baseline.ingest.capture_failed",
  registerFailed: "application_baseline.ingest.register_failed",
  archiveNotAuthorised: "application_baseline.ingest.archive_not_authorised",
  documentsUnavailable: "application_baseline.ingest.documents_unavailable",
  documentsNotFound: "application_baseline.ingest.documents_not_found",
  hashMismatch: "application_baseline.ingest.hash_mismatch",
  liveFollow: "application_baseline.ingest.live_follow",
  versionRequired: "application_baseline.ingest.version_required",
  archiveMalformed: "application_baseline.ingest.archive_malformed",
  archiveEncrypted: "application_baseline.ingest.archive_encrypted",
  archiveUnsafePath: "application_baseline.ingest.archive_unsafe_path",
  archiveLinkEscape: "application_baseline.ingest.archive_link_escape",
  archiveBomb: "application_baseline.ingest.archive_bomb",
  archiveMemberLimit: "application_baseline.ingest.archive_member_limit",
  archiveExpandedLimit: "application_baseline.ingest.archive_expanded_limit",
  inspectionNotFound: "application_baseline.ingest.inspection_not_found",
  inspectionNotReady: "application_baseline.ingest.inspection_not_ready",
  externalInvalidLocator: "application_baseline.ingest.external_invalid_locator",
  externalUnsafeLocator: "application_baseline.ingest.external_unsafe_locator",
  externalCredentials: "application_baseline.ingest.external_credentials",
  externalHashInvalid: "application_baseline.ingest.external_hash_invalid",
} as const;

export type IngestErrorCode =
  (typeof INGEST_ERROR_CODES)[keyof typeof INGEST_ERROR_CODES];

export class ApplicationBaselineIngestError extends Error {
  readonly code: IngestErrorCode;

  constructor(code: IngestErrorCode, message?: string) {
    super(message ?? code);
    this.name = "ApplicationBaselineIngestError";
    this.code = code;
  }
}

export function isApplicationBaselineIngestError(
  error: unknown,
): error is ApplicationBaselineIngestError {
  return error instanceof ApplicationBaselineIngestError;
}
