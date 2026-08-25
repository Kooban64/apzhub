import {
  resolveProductionAffectingEnvironmentIds,
  type PlanStartStrategyGroupRef,
} from "@apzhub/qep-production-protection";

import { productionProtectionActorFromAuthenticatedContext } from "./production-protection-actor";
import {
  createExecutionTargetLookup,
  createProductionEnvironmentLookup,
  createRequestProductionProtectionService,
} from "./production-protection-runtime";
import type { PlatformApiRequestContext } from "@/lib/api/v1/auth/with-platform-api-auth";

/**
 * AB-06-B consult. Called from handleStartPlanExecution immediately before
 * orchestrator.startPlan. Does not modify QXT.
 */
export async function consultQualityExecutionPlanStart(input: {
  readonly context: PlatformApiRequestContext;
  readonly applicationId: string;
  readonly planId: string;
  readonly correlationId: string;
  readonly testExecutionId: string;
  readonly strategyGroups: readonly PlanStartStrategyGroupRef[];
}): Promise<void> {
  const actor = productionProtectionActorFromAuthenticatedContext(input.context);
  const productionEnvironmentIds = await resolveProductionAffectingEnvironmentIds({
    tenantId: actor.tenantId,
    applicationId: input.applicationId,
    strategyGroups: input.strategyGroups,
    environments: createProductionEnvironmentLookup(),
    targets: createExecutionTargetLookup(),
  });
  await createRequestProductionProtectionService(
    actor,
  ).assertQualityExecutionPlanStartAllowed({
    tenantId: actor.tenantId,
    applicationId: input.applicationId,
    actorId: actor.actorId,
    planId: input.planId,
    correlationId: input.correlationId,
    testExecutionId: input.testExecutionId,
    productionEnvironmentIds,
  });
}
