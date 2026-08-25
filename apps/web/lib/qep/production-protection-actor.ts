import type { PlatformApiRequestContext } from "@/lib/api/v1/auth/with-platform-api-auth";
import { sessionTenantId } from "@/lib/api/v1/handlers/require-qep-permission";
import type { ProductionProtectionActorContext } from "@apzhub/qep-production-protection";

/**
 * Human actor is established from the authenticated session only.
 * Request bodies cannot supply actorKind, actorId, or tenant.
 */
export function productionProtectionActorFromAuthenticatedContext(
  context: PlatformApiRequestContext,
): ProductionProtectionActorContext {
  return {
    tenantId: sessionTenantId(context),
    actorId: context.serviceContext.userId,
    actorKind: "human",
    permissions: context.serviceContext.permissions ?? [],
  };
}
