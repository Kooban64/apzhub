import type { EnvironmentContextLookup } from "../application/ports";
import type { ApplicationEnvironmentCategory } from "../vocabulary";

export type InMemoryEnvironmentContext = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly applicationEnvironmentId: string;
  readonly category: ApplicationEnvironmentCategory;
};

export function createInMemoryEnvironmentContextLookup(
  rows: readonly InMemoryEnvironmentContext[] = [],
): EnvironmentContextLookup {
  const store = [...rows];

  return {
    async resolve(input) {
      const exact = store.find(
        (row) =>
          row.tenantId === input.tenantId &&
          row.applicationId === input.applicationId &&
          row.applicationEnvironmentId === input.applicationEnvironmentId,
      );
      if (exact) {
        return {
          status: "resolved",
          applicationEnvironmentId: exact.applicationEnvironmentId,
          category: exact.category,
        };
      }
      const sameTenant = store.some(
        (row) =>
          row.tenantId === input.tenantId &&
          row.applicationEnvironmentId === input.applicationEnvironmentId,
      );
      if (sameTenant) {
        return { status: "not_associated" };
      }
      return { status: "not_found" };
    },
  };
}
