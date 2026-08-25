/**
 * AB-06-A production association lookup.
 * Returns only resolved/not_found/not_associated plus the recorded category.
 * Does not copy baseUrl, credentials, runtime status, or dispatch policy.
 */
import type {
  EnvironmentContextLookup,
  EnvironmentContextLookupResult,
} from "@apzhub/qep-application-baseline";
import { isApplicationEnvironmentCategory } from "@apzhub/qep-application-baseline";

import { getApplicationService } from "./application-runtime";

export function createProductionEnvironmentContextLookup(): EnvironmentContextLookup {
  return {
    async resolve(input) {
      const service = getApplicationService();
      try {
        const environment = await service.getEnvironment(
          input.tenantId,
          input.applicationId,
          input.applicationEnvironmentId,
        );
        if (!isApplicationEnvironmentCategory(environment.category)) {
          return { status: "not_found" };
        }
        return {
          status: "resolved",
          applicationEnvironmentId: environment.id,
          category: environment.category,
        } satisfies EnvironmentContextLookupResult;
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
