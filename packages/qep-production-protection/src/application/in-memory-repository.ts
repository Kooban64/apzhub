import { productionProtectionError } from "../errors";
import type {
  ProductionAuthorisation,
  ProductionAuthorisationProvenance,
} from "../models";
import type { ProductionProtectionRepository } from "./ports";

export function createInMemoryProductionProtectionRepository(): ProductionProtectionRepository {
  const authorisations = new Map<string, ProductionAuthorisation>();
  const provenance = new Map<string, ProductionAuthorisationProvenance[]>();

  function key(tenantId: string, id: string): string {
    return `${tenantId}:${id}`;
  }

  return {
    async get(tenantId, authorisationId) {
      return authorisations.get(key(tenantId, authorisationId));
    },
    async listByApplication(tenantId, applicationId) {
      return [...authorisations.values()]
        .filter(
          (row) => row.tenantId === tenantId && row.applicationId === applicationId,
        )
        .sort((a, b) => b.grantedAt.localeCompare(a.grantedAt));
    },
    async listOpenForEnvironment(input) {
      return [...authorisations.values()]
        .filter(
          (row) =>
            row.tenantId === input.tenantId &&
            row.applicationId === input.applicationId &&
            row.applicationEnvironmentId === input.applicationEnvironmentId &&
            row.activity === input.activity &&
            row.status === "open",
        )
        .sort((a, b) => a.grantedAt.localeCompare(b.grantedAt));
    },
    async save(authorisation) {
      const existing = authorisations.get(
        key(authorisation.tenantId, authorisation.id),
      );
      if (existing && existing.status !== "open" && authorisation.status === "open") {
        throw productionProtectionError("production_protection.not_open");
      }
      authorisations.set(key(authorisation.tenantId, authorisation.id), authorisation);
    },
    async appendProvenance(record) {
      const list = provenance.get(record.authorisationId) ?? [];
      provenance.set(record.authorisationId, [...list, record]);
    },
    async listProvenance(tenantId, authorisationId) {
      const row = authorisations.get(key(tenantId, authorisationId));
      if (!row) return [];
      return provenance.get(authorisationId) ?? [];
    },
  };
}

export function createInMemoryProductionEnvironmentLookup(
  rows: readonly {
    readonly tenantId: string;
    readonly applicationId: string;
    readonly applicationEnvironmentId: string;
    readonly category: string;
  }[] = [],
) {
  const store = [...rows];
  return {
    async resolve(input: {
      readonly tenantId: string;
      readonly applicationId: string;
      readonly applicationEnvironmentId: string;
    }) {
      const exact = store.find(
        (row) =>
          row.tenantId === input.tenantId &&
          row.applicationId === input.applicationId &&
          row.applicationEnvironmentId === input.applicationEnvironmentId,
      );
      if (exact) {
        if (
          exact.category !== "development" &&
          exact.category !== "test" &&
          exact.category !== "staging" &&
          exact.category !== "production" &&
          exact.category !== "custom"
        ) {
          return { status: "unreadable" as const };
        }
        return {
          status: "resolved" as const,
          applicationEnvironmentId: exact.applicationEnvironmentId,
          category: exact.category as
            "development" | "test" | "staging" | "production" | "custom",
        };
      }
      const sameTenant = store.some(
        (row) =>
          row.tenantId === input.tenantId &&
          row.applicationEnvironmentId === input.applicationEnvironmentId,
      );
      if (sameTenant) {
        return { status: "not_associated" as const };
      }
      return { status: "not_found" as const };
    },
  };
}

export function createInMemoryExecutionTargetLookup(
  rows: readonly {
    readonly tenantId: string;
    readonly applicationId: string;
    readonly targetId: string;
    readonly environmentId?: string;
  }[] = [],
) {
  const store = [...rows];
  return {
    async resolve(input: {
      readonly tenantId: string;
      readonly applicationId: string;
      readonly targetId: string;
    }) {
      const exact = store.find(
        (row) =>
          row.tenantId === input.tenantId &&
          row.applicationId === input.applicationId &&
          row.targetId === input.targetId,
      );
      if (exact) {
        return {
          status: "resolved" as const,
          targetId: exact.targetId,
          ...(exact.environmentId ? { environmentId: exact.environmentId } : {}),
        };
      }
      const sameTenant = store.some(
        (row) => row.tenantId === input.tenantId && row.targetId === input.targetId,
      );
      if (sameTenant) {
        return { status: "not_associated" as const };
      }
      return { status: "not_found" as const };
    },
  };
}
