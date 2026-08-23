export const runtime = "nodejs";

import { NextResponse } from "next/server";

import { buildOrganisationAdminAccess } from "@/lib/organisation-admin/build-access";
import { ORGANISATION_ADMIN_PERMISSION } from "@/lib/organisation-admin/nav";
import { requireOrganisationAdminRoute } from "@/lib/organisation-admin/route-guard";

export async function GET(): Promise<NextResponse> {
  const guard = await requireOrganisationAdminRoute(ORGANISATION_ADMIN_PERMISSION);
  if (!guard.ok) {
    return guard.response as NextResponse;
  }

  try {
    const data = await buildOrganisationAdminAccess(guard.tenantId);
    if (!data) {
      return NextResponse.json(
        {
          error: {
            code: "TENANT_NOT_FOUND",
            message: "Active organisation was not found",
          },
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      data,
      meta: {
        permission: ORGANISATION_ADMIN_PERMISSION,
        tenantId: guard.tenantId,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          code: "ORG_ADMIN_ACCESS_FAILED",
          message:
            error instanceof Error
              ? error.message
              : "Failed to load organisation access",
        },
      },
      { status: 500 },
    );
  }
}
