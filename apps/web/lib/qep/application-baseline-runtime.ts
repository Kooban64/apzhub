/**
 * AB-FND-04 composition: HTTP binds a per-request human actor to the frozen
 * `createApplicationBaselineService`. There is no second runtime behind the API.
 */
import {
  createApplicationBaselinePersistence,
  createApplicationBaselineService,
  createInMemoryArchiveInspectionStore,
  createInMemoryBaselineAudit,
  createInMemoryBaselineEvents,
  commitArchiveInspection,
  inspectArchiveForIngest,
  ingestSingleFile,
  referenceExistingPlatformDocument,
  registerExternalReference,
  type ApplicationBaselineRepository,
  type ApplicationBaselineService,
  type ArchiveInspectionStore,
  type BaselineActorContext,
  type BaselineAuditRecord,
  type CommitArchiveIngestResult,
  type GovernedDocumentCapture,
  type IngestSingleFileCommand,
  type IngestSingleFileResult,
  type InspectArchiveIngestResult,
  type PlatformDocumentVersionLookup,
  type ReferenceExistingPlatformDocumentCommand,
  type ReferenceExistingPlatformDocumentResult,
  type RegisterExternalReferenceCommand,
  type RegisterExternalReferenceResult,
  type QualityContextObjectLookup,
  type SourceContextRepositoryLookup,
  type EnvironmentContextLookup,
} from "@apzhub/qep-application-baseline";

import { getApplicationService } from "./application-runtime";
import { createGatewayGovernedDocumentCapture } from "./governed-document-capture";
import {
  createPinnedDocumentContentReader,
  resetPinnedDocumentContentForTests,
} from "./governed-document-content";
import { createGatewayPlatformDocumentVersionLookup } from "./governed-document-lookup";
import { resolveCoreQePersistence } from "./persistence/resolve-core-qe-persistence";
import { createProductionQualityContextLookup } from "./quality-context-object-lookup";
import { createProductionSourceContextLookup } from "./source-context-repository-lookup";
import { createProductionEnvironmentContextLookup } from "./environment-context-lookup";

const globalForBaseline = globalThis as typeof globalThis & {
  __apzqepApplicationBaselineRepository?: ApplicationBaselineRepository;
  __apzqepApplicationBaselineAudit?: ReturnType<typeof createInMemoryBaselineAudit>;
  __apzqepApplicationBaselineEvents?: ReturnType<typeof createInMemoryBaselineEvents>;
  __apzqepGovernedDocumentCapture?: GovernedDocumentCapture;
  __apzqepPlatformDocumentVersionLookup?: PlatformDocumentVersionLookup;
  __apzqepArchiveInspectionStore?: ArchiveInspectionStore;
  __apzqepQualityContextLookup?: QualityContextObjectLookup;
  __apzqepSourceContextLookup?: SourceContextRepositoryLookup;
  __apzqepEnvironmentContextLookup?: EnvironmentContextLookup;
};

function applicationLookup() {
  return {
    async exists(tenantId: string, applicationId: string): Promise<boolean> {
      try {
        await getApplicationService().get(tenantId, applicationId);
        return true;
      } catch {
        return false;
      }
    },
    async readDescription(
      tenantId: string,
      applicationId: string,
    ): Promise<string | undefined> {
      const application = await getApplicationService().get(tenantId, applicationId);
      return application.description;
    },
  };
}

export function getApplicationBaselineRepository(): ApplicationBaselineRepository {
  if (!globalForBaseline.__apzqepApplicationBaselineRepository) {
    const persistence = resolveCoreQePersistence();
    globalForBaseline.__apzqepApplicationBaselineRepository =
      createApplicationBaselinePersistence({
        mode: persistence.mode,
        ...(persistence.db ? { db: persistence.db } : {}),
        allowInMemoryPersistence: persistence.mode === "memory",
      });
  }
  return globalForBaseline.__apzqepApplicationBaselineRepository;
}

export function getApplicationBaselineAuditRecords(): readonly BaselineAuditRecord[] {
  return getAuditSink().records;
}

function getAuditSink() {
  if (!globalForBaseline.__apzqepApplicationBaselineAudit) {
    globalForBaseline.__apzqepApplicationBaselineAudit = createInMemoryBaselineAudit();
  }
  return globalForBaseline.__apzqepApplicationBaselineAudit;
}

function getEventPublisher() {
  if (!globalForBaseline.__apzqepApplicationBaselineEvents) {
    globalForBaseline.__apzqepApplicationBaselineEvents =
      createInMemoryBaselineEvents();
  }
  return globalForBaseline.__apzqepApplicationBaselineEvents;
}

/**
 * Actor kind is taken only from this server-side context.
 * HTTP callers cannot supply `actorKind`.
 */
export function createRequestApplicationBaselineService(
  actor: BaselineActorContext,
): ApplicationBaselineService {
  return createApplicationBaselineService({
    repository: getApplicationBaselineRepository(),
    actor,
    audit: getAuditSink(),
    events: getEventPublisher(),
    applications: applicationLookup(),
    documentContent: createPinnedDocumentContentReader(),
    qualityContext:
      globalForBaseline.__apzqepQualityContextLookup ??
      createProductionQualityContextLookup(),
    sourceContext:
      globalForBaseline.__apzqepSourceContextLookup ??
      createProductionSourceContextLookup(),
    environments:
      globalForBaseline.__apzqepEnvironmentContextLookup ??
      createProductionEnvironmentContextLookup(),
  });
}

export function getGovernedDocumentCapture(): GovernedDocumentCapture {
  if (!globalForBaseline.__apzqepGovernedDocumentCapture) {
    globalForBaseline.__apzqepGovernedDocumentCapture =
      createGatewayGovernedDocumentCapture();
  }
  return globalForBaseline.__apzqepGovernedDocumentCapture;
}

export function setGovernedDocumentCaptureForTests(
  capture: GovernedDocumentCapture | undefined,
): void {
  globalForBaseline.__apzqepGovernedDocumentCapture = capture;
}

export function getPlatformDocumentVersionLookup(): PlatformDocumentVersionLookup {
  if (!globalForBaseline.__apzqepPlatformDocumentVersionLookup) {
    globalForBaseline.__apzqepPlatformDocumentVersionLookup =
      createGatewayPlatformDocumentVersionLookup();
  }
  return globalForBaseline.__apzqepPlatformDocumentVersionLookup;
}

export function setPlatformDocumentVersionLookupForTests(
  lookup: PlatformDocumentVersionLookup | undefined,
): void {
  globalForBaseline.__apzqepPlatformDocumentVersionLookup = lookup;
}

export async function ingestSingleFileForRequest(
  actor: BaselineActorContext,
  command: IngestSingleFileCommand,
): Promise<IngestSingleFileResult> {
  return ingestSingleFile({
    service: createRequestApplicationBaselineService(actor),
    capture: getGovernedDocumentCapture(),
    actor,
    audit: getAuditSink(),
    command,
  });
}

export async function referenceExistingPlatformDocumentForRequest(
  actor: BaselineActorContext,
  command: ReferenceExistingPlatformDocumentCommand,
): Promise<ReferenceExistingPlatformDocumentResult> {
  return referenceExistingPlatformDocument({
    service: createRequestApplicationBaselineService(actor),
    lookup: getPlatformDocumentVersionLookup(),
    actor,
    audit: getAuditSink(),
    command,
  });
}

export async function registerExternalReferenceForRequest(
  actor: BaselineActorContext,
  command: RegisterExternalReferenceCommand,
): Promise<RegisterExternalReferenceResult> {
  return registerExternalReference({
    service: createRequestApplicationBaselineService(actor),
    actor,
    audit: getAuditSink(),
    command,
  });
}

function getArchiveInspectionStore(): ArchiveInspectionStore {
  if (!globalForBaseline.__apzqepArchiveInspectionStore) {
    globalForBaseline.__apzqepArchiveInspectionStore =
      createInMemoryArchiveInspectionStore();
  }
  return globalForBaseline.__apzqepArchiveInspectionStore;
}

export async function inspectArchiveForRequest(
  actor: BaselineActorContext,
  command: {
    readonly tenantId: string;
    readonly applicationId: string;
    readonly actorId: string;
    readonly correlationId: string;
    readonly filename: string;
    readonly bytes: Uint8Array;
    readonly organisationId?: string;
  },
): Promise<InspectArchiveIngestResult> {
  return inspectArchiveForIngest({
    service: createRequestApplicationBaselineService(actor),
    store: getArchiveInspectionStore(),
    actor,
    audit: getAuditSink(),
    command,
  });
}

export async function commitArchiveInspectionForRequest(
  actor: BaselineActorContext,
  command: {
    readonly tenantId: string;
    readonly applicationId: string;
    readonly actorId: string;
    readonly correlationId: string;
    readonly inspectionId: string;
    readonly memberPaths?: readonly string[];
  },
): Promise<CommitArchiveIngestResult> {
  return commitArchiveInspection({
    service: createRequestApplicationBaselineService(actor),
    store: getArchiveInspectionStore(),
    capture: getGovernedDocumentCapture(),
    actor,
    audit: getAuditSink(),
    command,
  });
}

export function setQualityContextLookupForTests(
  lookup: QualityContextObjectLookup | undefined,
): void {
  globalForBaseline.__apzqepQualityContextLookup = lookup;
}

export function setSourceContextLookupForTests(
  lookup: SourceContextRepositoryLookup | undefined,
): void {
  globalForBaseline.__apzqepSourceContextLookup = lookup;
}

export function setEnvironmentContextLookupForTests(
  lookup: EnvironmentContextLookup | undefined,
): void {
  globalForBaseline.__apzqepEnvironmentContextLookup = lookup;
}

export function resetApplicationBaselineRuntimeForTests(): void {
  globalForBaseline.__apzqepApplicationBaselineRepository = undefined;
  globalForBaseline.__apzqepApplicationBaselineAudit = undefined;
  globalForBaseline.__apzqepApplicationBaselineEvents = undefined;
  globalForBaseline.__apzqepGovernedDocumentCapture = undefined;
  globalForBaseline.__apzqepPlatformDocumentVersionLookup = undefined;
  globalForBaseline.__apzqepArchiveInspectionStore = undefined;
  globalForBaseline.__apzqepQualityContextLookup = undefined;
  globalForBaseline.__apzqepSourceContextLookup = undefined;
  globalForBaseline.__apzqepEnvironmentContextLookup = undefined;
  resetPinnedDocumentContentForTests();
}
