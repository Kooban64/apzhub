import type { ApplicationBaselineService } from "../service-contract";
import type { ApplicationBaselineVersion } from "../models";
import { ApplicationBaselineIngestError, INGEST_ERROR_CODES } from "./errors";

export async function ensureDraftBaselineVersion(
  service: ApplicationBaselineService,
  command: {
    readonly tenantId: string;
    readonly applicationId: string;
    readonly actorId: string;
  },
): Promise<{ version: ApplicationBaselineVersion; createdDraft: boolean }> {
  const versions = await service.listVersions(command.tenantId, command.applicationId);
  const existingDraft = versions.find((version) => version.status === "draft");
  if (existingDraft) {
    return { version: existingDraft, createdDraft: false };
  }
  const created = await service.createDraftVersion({
    tenantId: command.tenantId,
    applicationId: command.applicationId,
    actorId: command.actorId,
  });
  if (created.status !== "draft") {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.registerFailed);
  }
  return { version: created, createdDraft: true };
}
