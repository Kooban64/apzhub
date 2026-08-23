import { createHash, randomUUID } from "node:crypto";

import {
  createAxeAdapter,
  createApzpenAdapter,
  createCiAdapter,
  createK6Adapter,
  createMemoryDispatchStore,
  createNewmanAdapter,
  createPlaywrightAdapter,
  createPostgresDispatchStore,
  createQualityExecutionOrchestrator,
  createVitestAdapter,
  type QualityDispatchStore,
} from "@apzhub/quality-execution";
import type { ServiceRequestContext } from "@apzhub/platform-service-contracts";

import {
  getPlatformApiGatewayBootstrap,
  getPlatformServiceGateway,
} from "@/lib/api/v1/gateway/bootstrap";
import { resolveCoreQePersistence } from "@/lib/qep/persistence/resolve-core-qe-persistence";
import { createQualityExecutionCiPort } from "@/lib/qep/quality-execution-ci-port";
import { createQualityExecutionPenPort } from "@/lib/qep/quality-execution-pen-port";
import { getTestManagementService } from "@/lib/qep/test-management-runtime";

const globalForQxt = globalThis as typeof globalThis & {
  __apzQualityExecution?: ReturnType<typeof createQualityExecutionOrchestrator>;
};

function hashBody(body: string): string {
  return `sha256:${createHash("sha256").update(body).digest("hex")}`;
}

export function getQualityExecutionOrchestrator() {
  if (!globalForQxt.__apzQualityExecution) {
    const persistence = resolveCoreQePersistence();
    const store: QualityDispatchStore =
      persistence.mode === "postgres" && persistence.db
        ? createPostgresDispatchStore(persistence.db)
        : createMemoryDispatchStore();
    const ciPort = createQualityExecutionCiPort();
    globalForQxt.__apzQualityExecution = createQualityExecutionOrchestrator({
      store,
      adapters: {
        playwright: createPlaywrightAdapter(),
        newman: createNewmanAdapter(),
        axe: createAxeAdapter(),
        k6: createK6Adapter(),
        "qep-unit": createVitestAdapter(),
        "apzpen-execution": createApzpenAdapter(createQualityExecutionPenPort()),
        "github-actions": createCiAdapter("github-actions", ciPort),
        "gitlab-ci": createCiAdapter("gitlab-ci", ciPort),
      },
      correlate: async (input) => {
        await getTestManagementService().correlateAutomation({
          tenantId: input.tenantId,
          testExecutionId: input.testExecutionId,
          automationExecutionId: input.dispatchId,
          correlationId: input.correlationId,
        });
      },
      evidence: async (input) => {
        const bootstrap = await getPlatformApiGatewayBootstrap();
        if (!bootstrap.qepEnabled) return undefined;
        const gateway = await getPlatformServiceGateway();
        const ctx: ServiceRequestContext = {
          tenantId: input.tenantId,
          userId: "quality-execution",
          correlationId: input.correlationId,
          permissions: ["qep.evidence.create", "qep.evidence.associate"],
        };
        const dto = await gateway.qep.evidence.capture(ctx, {
          projectId: input.applicationId,
          ownerId: "quality-execution",
          sourceKind: "quality_execution",
          sourceSystemId: input.dispatchId,
          mediaType: input.mediaType,
          contentBase64: Buffer.from(input.body, "utf8").toString("base64"),
          contentHash: hashBody(input.body),
          hashAlgorithm: "sha256",
          title: input.title,
          tags: ["quality-execution", input.dispatchId],
        });
        await gateway.qep.evidence.associate(ctx, dto.id, {
          expectedRevision: dto.revision,
          targetCapability: "test_execution",
          targetId: input.testExecutionId,
          relationType: "supports",
        });
        return dto.id;
      },
    });
  }
  return globalForQxt.__apzQualityExecution;
}

export function newQualityExecutionCorrelationId(): string {
  return `qxt_${randomUUID()}`;
}

export function resetQualityExecutionForTests(): void {
  delete globalForQxt.__apzQualityExecution;
}
