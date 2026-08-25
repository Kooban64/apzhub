/**
 * AB-06-B composition: HTTP binds a per-request human actor to
 * `createProductionProtectionService`. Consult uses the same SoR.
 */
import {
  createProductionProtectionPersistence,
  createProductionProtectionService,
  createInMemoryProductionProtectionAudit,
  createInMemoryProductionProtectionEvents,
  type ProductionProtectionActorContext,
  type ProductionProtectionAuditRecord,
  type ProductionProtectionRepository,
  type ProductionProtectionService,
  type ProductionEnvironmentLookup,
  type ExecutionTargetLookup,
} from "@apzhub/qep-production-protection";

import { getApplicationService } from "./application-runtime";
import { resolveCoreQePersistence } from "./persistence/resolve-core-qe-persistence";

const globalForProtection = globalThis as typeof globalThis & {
  __apzqepProductionProtectionRepository?: ProductionProtectionRepository;
  __apzqepProductionProtectionAudit?: ReturnType<
    typeof createInMemoryProductionProtectionAudit
  >;
  __apzqepProductionProtectionEvents?: ReturnType<
    typeof createInMemoryProductionProtectionEvents
  >;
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
  };
}

export function createProductionEnvironmentLookup(): ProductionEnvironmentLookup {
  return {
    async resolve(input) {
      const service = getApplicationService();
      try {
        const environment = await service.getEnvironment(
          input.tenantId,
          input.applicationId,
          input.applicationEnvironmentId,
        );
        const category = environment.category;
        if (
          category !== "development" &&
          category !== "test" &&
          category !== "staging" &&
          category !== "production" &&
          category !== "custom"
        ) {
          return { status: "unreadable" };
        }
        return {
          status: "resolved",
          applicationEnvironmentId: environment.id,
          category,
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (!message.includes("not_found")) throw error;
      }
      const applications = await service.list({ tenantId: input.tenantId });
      for (const application of applications) {
        if (application.id === input.applicationId) continue;
        const others = await service.listEnvironments(input.tenantId, application.id);
        if (others.some((row) => row.id === input.applicationEnvironmentId)) {
          return { status: "not_associated" };
        }
      }
      return { status: "not_found" };
    },
  };
}

export function createExecutionTargetLookup(): ExecutionTargetLookup {
  return {
    async resolve(input) {
      const service = getApplicationService();
      try {
        const target = await service.getExecutionTarget(
          input.tenantId,
          input.applicationId,
          input.targetId,
        );
        return {
          status: "resolved",
          targetId: target.id,
          ...(target.environmentId ? { environmentId: target.environmentId } : {}),
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (!message.includes("not_found")) throw error;
      }
      const applications = await service.list({ tenantId: input.tenantId });
      for (const application of applications) {
        if (application.id === input.applicationId) continue;
        const others = await service.listExecutionTargets(
          input.tenantId,
          application.id,
        );
        if (others.some((row) => row.id === input.targetId)) {
          return { status: "not_associated" };
        }
      }
      return { status: "not_found" };
    },
  };
}

export function getProductionProtectionRepository(): ProductionProtectionRepository {
  if (!globalForProtection.__apzqepProductionProtectionRepository) {
    const persistence = resolveCoreQePersistence();
    globalForProtection.__apzqepProductionProtectionRepository =
      createProductionProtectionPersistence({
        mode: persistence.mode,
        ...(persistence.db ? { db: persistence.db } : {}),
        allowInMemoryPersistence: persistence.mode === "memory",
      });
  }
  return globalForProtection.__apzqepProductionProtectionRepository;
}

function getAuditSink() {
  if (!globalForProtection.__apzqepProductionProtectionAudit) {
    globalForProtection.__apzqepProductionProtectionAudit =
      createInMemoryProductionProtectionAudit();
  }
  return globalForProtection.__apzqepProductionProtectionAudit;
}

function getEventPublisher() {
  if (!globalForProtection.__apzqepProductionProtectionEvents) {
    globalForProtection.__apzqepProductionProtectionEvents =
      createInMemoryProductionProtectionEvents();
  }
  return globalForProtection.__apzqepProductionProtectionEvents;
}

export function getProductionProtectionAuditRecords(): readonly ProductionProtectionAuditRecord[] {
  return getAuditSink().records;
}

export function createRequestProductionProtectionService(
  actor: ProductionProtectionActorContext,
): ProductionProtectionService {
  return createProductionProtectionService({
    repository: getProductionProtectionRepository(),
    actor,
    audit: getAuditSink(),
    events: getEventPublisher(),
    environments: createProductionEnvironmentLookup(),
    applications: applicationLookup(),
  });
}

export function resetProductionProtectionRuntimeForTests(): void {
  globalForProtection.__apzqepProductionProtectionRepository = undefined;
  globalForProtection.__apzqepProductionProtectionAudit = undefined;
  globalForProtection.__apzqepProductionProtectionEvents = undefined;
}
