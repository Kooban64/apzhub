import type { SourceContextRepositoryLookup } from "../application/ports";

export type InMemorySourceContextRepository = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly scmRepositoryId: string;
  readonly applicationRepositoryId?: string;
  readonly pinIdentity?: string;
};

function matchesIdentity(
  row: InMemorySourceContextRepository,
  input: {
    readonly scmRepositoryId?: string;
    readonly applicationRepositoryId?: string;
  },
): boolean {
  if (input.scmRepositoryId && input.applicationRepositoryId) {
    return (
      row.scmRepositoryId === input.scmRepositoryId &&
      row.applicationRepositoryId === input.applicationRepositoryId
    );
  }
  if (input.scmRepositoryId) {
    return row.scmRepositoryId === input.scmRepositoryId;
  }
  return row.applicationRepositoryId === input.applicationRepositoryId;
}

export function createInMemorySourceContextLookup(
  rows: readonly InMemorySourceContextRepository[] = [],
): SourceContextRepositoryLookup {
  const store = [...rows];

  return {
    async resolve(input) {
      const exact = store.find(
        (row) =>
          row.tenantId === input.tenantId &&
          row.applicationId === input.applicationId &&
          matchesIdentity(row, input),
      );
      if (exact) {
        return {
          status: "resolved",
          scmRepositoryId: exact.scmRepositoryId,
          ...(exact.applicationRepositoryId
            ? { applicationRepositoryId: exact.applicationRepositoryId }
            : {}),
          ...(exact.pinIdentity ? { pinIdentity: exact.pinIdentity } : {}),
        };
      }
      const sameTenant = store.some(
        (row) => row.tenantId === input.tenantId && matchesIdentity(row, input),
      );
      if (sameTenant) {
        return { status: "not_associated" };
      }
      return { status: "not_found" };
    },
  };
}
