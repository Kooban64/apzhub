import type { QualityContextObjectLookup } from "../application/ports";
import type { QualityContextKind } from "./vocabulary";
import { qualityContextRefKey } from "./invariants";

export type InMemoryQualityContextObject = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly kind: QualityContextKind;
  readonly objectId: string;
  readonly pinIdentity?: string;
};

export function createInMemoryQualityContextLookup(
  rows: readonly InMemoryQualityContextObject[] = [],
): QualityContextObjectLookup {
  const store = new Map(
    rows.map((row) => [
      `${row.tenantId}:${row.applicationId}:${qualityContextRefKey(row.kind, row.objectId)}`,
      row,
    ]),
  );

  return {
    async resolve(input) {
      const exact = store.get(
        `${input.tenantId}:${input.applicationId}:${qualityContextRefKey(input.kind, input.objectId)}`,
      );
      if (exact) {
        return exact.pinIdentity
          ? { status: "resolved", pinIdentity: exact.pinIdentity }
          : { status: "resolved" };
      }
      const sameTenant = [...store.values()].some(
        (row) =>
          row.tenantId === input.tenantId &&
          row.kind === input.kind &&
          row.objectId === input.objectId,
      );
      if (sameTenant) {
        return { status: "not_associated" };
      }
      return { status: "not_found" };
    },
  };
}
