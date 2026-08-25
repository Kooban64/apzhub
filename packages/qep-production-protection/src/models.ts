import type { ProductionAuthorisationId } from "./identifiers";
import type {
  ApplicationEnvironmentCategory,
  ProductionAuthorisationActivity,
  ProductionAuthorisationProvenanceKind,
  ProductionAuthorisationStatus,
} from "./vocabulary";

export type ProductionAuthorisation = {
  readonly id: ProductionAuthorisationId;
  readonly tenantId: string;
  readonly applicationId: string;
  readonly applicationEnvironmentId: string;
  readonly activity: ProductionAuthorisationActivity;
  readonly status: ProductionAuthorisationStatus;
  readonly categorySnapshot: "production";
  readonly grantedBy: string;
  readonly grantedAt: string;
  readonly expiresAt: string;
  readonly note?: string;
  readonly consumedAt?: string;
  readonly consumedCorrelationId?: string;
  readonly consumedPlanId?: string;
  readonly consumedTestExecutionId?: string;
  readonly revokedBy?: string;
  readonly revokedAt?: string;
  readonly revokeNote?: string;
};

export type ProductionAuthorisationProvenance = {
  readonly id: string;
  readonly tenantId: string;
  readonly authorisationId: ProductionAuthorisationId;
  readonly kind: ProductionAuthorisationProvenanceKind;
  readonly at: string;
  readonly actorId: string;
  readonly correlationId?: string;
  readonly payload: Readonly<Record<string, unknown>>;
};

export type GrantProductionAuthorisationCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly actorId: string;
  readonly applicationEnvironmentId: string;
  readonly expiresAt?: string;
  readonly note?: string;
  readonly correlationId?: string;
};

export type RevokeProductionAuthorisationCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly actorId: string;
  readonly authorisationId: string;
  readonly revokeNote?: string;
  readonly correlationId?: string;
};

export type AssertQualityExecutionPlanStartAllowedInput = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly actorId: string;
  readonly planId: string;
  readonly correlationId: string;
  readonly testExecutionId: string;
  readonly productionEnvironmentIds: readonly string[];
};

export type PlanStartStrategyGroupRef = {
  readonly environmentId?: string;
  readonly infrastructureTargetId?: string;
};

export type ConsultAllowResult = {
  readonly allowed: true;
  readonly consumedAuthorisationIds: readonly ProductionAuthorisationId[];
};

/** Category is audit identity at grant. Live consult re-reads Application SoR. */
export type ProductionCategorySnapshot = Extract<
  ApplicationEnvironmentCategory,
  "production"
>;
