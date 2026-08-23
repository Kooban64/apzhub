export const runtime = "nodejs";

import { NextResponse } from "next/server";

import { inviteOrganisationMember } from "@/lib/iam/identity-lifecycle";
import { buildOrganisationAdminPeople } from "@/lib/organisation-admin/build-people";
import { ORGANISATION_ADMIN_PERMISSION } from "@/lib/organisation-admin/nav";
import { requireOrganisationAdminRoute } from "@/lib/organisation-admin/route-guard";

export async function GET(): Promise<NextResponse> {
  const guard = await requireOrganisationAdminRoute(ORGANISATION_ADMIN_PERMISSION);
  if (!guard.ok) {
    return guard.response as NextResponse;
  }

  try {
    const data = await buildOrganisationAdminPeople(guard.tenantId);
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
          code: "ORG_ADMIN_PEOPLE_FAILED",
          message:
            error instanceof Error
              ? error.message
              : "Failed to list organisation people",
        },
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  const guard = await requireOrganisationAdminRoute(ORGANISATION_ADMIN_PERMISSION);
  if (!guard.ok) {
    return guard.response as NextResponse;
  }

  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
    displayName?: string;
  };
  const email = body.email?.trim().toLowerCase() ?? "";
  if (!email || !email.includes("@")) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_FAILED",
          message: "A valid email is required",
        },
      },
      { status: 400 },
    );
  }

  try {
    const member = inviteOrganisationMember({
      organisationId: guard.tenantId,
      email,
      invitedBy: guard.session.user.id,
      displayName: body.displayName?.trim() || undefined,
    });
    const appUrl =
      process.env.APP_URL?.trim() ||
      process.env.NEXT_PUBLIC_APP_URL?.trim() ||
      "http://127.0.0.1:3300";
    return NextResponse.json({
      data: {
        email: member.email,
        status: member.status,
        inviteUrl: member.inviteToken ? `${appUrl}/invite/${member.inviteToken}` : null,
      },
      meta: { tenantId: guard.tenantId },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invite failed";
    const status = message.includes("persona_unknown") ? 400 : 500;
    return NextResponse.json(
      {
        error: {
          code: "ORG_ADMIN_INVITE_FAILED",
          message: "Unable to send invitation",
        },
      },
      { status },
    );
  }
}
