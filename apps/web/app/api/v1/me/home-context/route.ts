export const runtime = "nodejs";

import { withPlatformApiAuth } from "@/lib/api/v1/auth/with-platform-api-auth";
import type { NextRequest } from "next/server";
import type { PlatformApiRequestContext } from "@/lib/api/v1/auth/with-platform-api-auth";
import { jsonDataResponse } from "@/lib/api/v1/response";
import { resolveSessionAuthorization } from "@apzhub/platform-authorization/server";
import { listPlatformTenants } from "@apzhub/platform-identity/server";
import { resolveDashboardKindFromRoles } from "@/lib/demo/demo-personas";
import { DEMO_PERSONAS } from "@/lib/demo/demo-personas";
import { resolveHubLandingPath } from "@/lib/hub/resolve-hub-landing";
import { shellLandingForKind } from "@/lib/operator/shell-landing";
import { preferredShellFamily } from "@/lib/shell/shell-policy";
import { resolveTenantEntitlementsDurable } from "@/lib/commercial/resolve-entitlements";
import { ORGANISATION_ADMIN_PERMISSION } from "@/lib/organisation-admin/nav";

function looksLikeIdentifier(value: string): boolean {
  return (
    /^t[-_]/i.test(value) ||
    /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(value) ||
    value.length > 48
  );
}

async function organisationDisplayName(tenantId: string): Promise<string | null> {
  try {
    const tenants = await listPlatformTenants();
    const name = tenants.find((t) => t.tenantId === tenantId)?.name?.trim();
    if (!name || looksLikeIdentifier(name)) return null;
    return name;
  } catch {
    return null;
  }
}

async function handleGetHomeContext(
  _request: NextRequest,
  context: PlatformApiRequestContext,
) {
  const userId = context.session.user.id;
  const email = context.session.user.email?.toLowerCase() ?? "";
  const tenantId =
    context.serviceContext.tenantId ??
    context.session.tenantId ??
    context.session.user.activeTenantId;

  const authz = await resolveSessionAuthorization({
    userId,
    tenantId,
    productKey: "platform",
  });

  let kind = resolveDashboardKindFromRoles(authz.roles);
  const demoMatch = DEMO_PERSONAS.find((p) => p.email.toLowerCase() === email);
  if (demoMatch) {
    kind = demoMatch.kind;
  }

  const entitlements =
    context.productAccess ??
    (tenantId
      ? await resolveTenantEntitlementsDurable({ organisationId: tenantId, userId })
      : null);
  const shellFamily = preferredShellFamily(kind);
  const baseLanding = shellLandingForKind(kind);
  const landing =
    baseLanding.shell === "workspace"
      ? {
          ...baseLanding,
          path: resolveHubLandingPath(entitlements?.productKeys ?? []),
        }
      : baseLanding;

  const organisationName = tenantId ? await organisationDisplayName(tenantId) : null;

  const permissions = authz.permissions;
  const canAdministerOrganisation =
    permissions.includes(ORGANISATION_ADMIN_PERMISSION) ||
    permissions.includes("identity.*") ||
    permissions.includes("*") ||
    kind === "org_admin" ||
    kind === "superadmin";
  const canAdministerPlatform =
    permissions.includes("platform.nav.administration.view") ||
    permissions.includes("admin.platform") ||
    permissions.includes("platform.*") ||
    kind === "platform_admin" ||
    kind === "superadmin";

  return jsonDataResponse(
    {
      kind,
      shellFamily,
      landing,
      roles: authz.roles,
      permissions: permissions.slice(0, 80),
      tenantId: tenantId ?? null,
      organisationName,
      entitlements,
      canAdministerOrganisation,
      canAdministerPlatform,
      email,
      name: context.session.user.name,
    },
    context.tracing,
  );
}

export const GET = withPlatformApiAuth(handleGetHomeContext, {
  operation: "me.home_context",
});
