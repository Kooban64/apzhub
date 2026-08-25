import { productionProtectionError } from "../errors";
import type { PlanStartStrategyGroupRef } from "../models";
import type { ExecutionTargetLookup, ProductionEnvironmentLookup } from "./ports";

export async function resolveProductionAffectingEnvironmentIds(input: {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly strategyGroups: readonly PlanStartStrategyGroupRef[];
  readonly environments: ProductionEnvironmentLookup;
  readonly targets: ExecutionTargetLookup;
}): Promise<readonly string[]> {
  const candidateIds = new Set<string>();

  for (const group of input.strategyGroups) {
    if (group.environmentId) {
      candidateIds.add(group.environmentId);
    }
    if (group.infrastructureTargetId) {
      const target = await input.targets.resolve({
        tenantId: input.tenantId,
        applicationId: input.applicationId,
        targetId: group.infrastructureTargetId,
      });
      if (target.status === "not_found" || target.status === "not_associated") {
        throw productionProtectionError("production_protection.environment_unproven");
      }
      if (target.environmentId) {
        candidateIds.add(target.environmentId);
      }
    }
  }

  const productionIds: string[] = [];
  for (const environmentId of candidateIds) {
    const resolved = await input.environments.resolve({
      tenantId: input.tenantId,
      applicationId: input.applicationId,
      applicationEnvironmentId: environmentId,
    });
    if (resolved.status === "not_associated") {
      throw productionProtectionError("production_protection.not_associated");
    }
    if (resolved.status === "not_found" || resolved.status === "unreadable") {
      throw productionProtectionError("production_protection.environment_unproven");
    }
    if (resolved.category === "production") {
      productionIds.push(resolved.applicationEnvironmentId);
    }
  }

  return [...new Set(productionIds)];
}
