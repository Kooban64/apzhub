import type { ArchiveFormat, ArchiveInspectionManifest } from "./archive-inspect";

export const ARCHIVE_INGEST_OPERATION_STATES = [
  "queued",
  "inspecting",
  "inspected",
  "committing",
  "succeeded",
  "partial",
  "failed",
] as const;

export type ArchiveIngestOperationState =
  (typeof ARCHIVE_INGEST_OPERATION_STATES)[number];

export type ArchiveInspectionRecord = {
  readonly id: string;
  readonly tenantId: string;
  readonly applicationId: string;
  readonly actorId: string;
  readonly correlationId: string;
  readonly organisationId?: string;
  readonly createdAt: number;
  readonly expiresAt: number;
  readonly state: ArchiveIngestOperationState;
  readonly archiveFilename: string;
  readonly archiveBytes: Uint8Array;
  readonly format: ArchiveFormat;
  readonly manifest: ArchiveInspectionManifest;
};

export type ArchiveInspectionStore = {
  save(record: ArchiveInspectionRecord): Promise<void>;
  get(tenantId: string, inspectionId: string): Promise<ArchiveInspectionRecord | null>;
};

export function createInMemoryArchiveInspectionStore(): ArchiveInspectionStore {
  const records = new Map<string, ArchiveInspectionRecord>();
  return {
    async save(record) {
      records.set(`${record.tenantId}:${record.id}`, record);
    },
    async get(tenantId, inspectionId) {
      const record = records.get(`${tenantId}:${inspectionId}`) ?? null;
      if (!record) {
        return null;
      }
      if (Date.now() > record.expiresAt) {
        records.delete(`${tenantId}:${inspectionId}`);
        return null;
      }
      return record;
    },
  };
}
