import type { BaselineActorContext } from "@apzhub/qep-application-baseline";

import type { PlatformApiRequestContext } from "@/lib/api/v1/auth/with-platform-api-auth";
import { sessionTenantId } from "@/lib/api/v1/handlers/require-qep-permission";

/**
 * AB-FND-04: human actor is established from the authenticated session only.
 * Request bodies cannot supply `actorKind`, `actorId`, or tenant.
 */
export function baselineActorFromAuthenticatedContext(
  context: PlatformApiRequestContext,
): BaselineActorContext {
  return {
    tenantId: sessionTenantId(context),
    actorId: context.serviceContext.userId,
    actorKind: "human",
    permissions: context.serviceContext.permissions ?? [],
  };
}
