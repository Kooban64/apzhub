declare const brand: unique symbol;

type Brand<T, TBrand extends string> = T & { readonly [brand]: TBrand };

export type ProductionAuthorisationId = Brand<string, "ProductionAuthorisationId">;
export type ProductionAuthorisationProvenanceId = Brand<
  string,
  "ProductionAuthorisationProvenanceId"
>;

export const PRODUCTION_AUTHORISATION_ID_PREFIX = "qppa_" as const;
export const PRODUCTION_AUTHORISATION_PROVENANCE_ID_PREFIX = "qppp_" as const;

const SUFFIX = /[A-Za-z0-9][A-Za-z0-9_-]*$/;

function matchesPrefixedId(value: string, prefix: string): boolean {
  return value.startsWith(prefix) && SUFFIX.test(value.slice(prefix.length));
}

export function isProductionAuthorisationId(
  value: string,
): value is ProductionAuthorisationId {
  return matchesPrefixedId(value, PRODUCTION_AUTHORISATION_ID_PREFIX);
}

export function isProductionAuthorisationProvenanceId(
  value: string,
): value is ProductionAuthorisationProvenanceId {
  return matchesPrefixedId(value, PRODUCTION_AUTHORISATION_PROVENANCE_ID_PREFIX);
}

export function asProductionAuthorisationId(value: string): ProductionAuthorisationId {
  if (!isProductionAuthorisationId(value)) {
    throw new Error("production_protection.id_invalid");
  }
  return value;
}
