/**
 * Stream 1 commerce invite + provision handlers.
 */

import type { NextRequest } from "next/server";

import { listPlatformTenants } from "@apzhub/platform-identity/server";

import type { PlatformApiRequestContext } from "../auth/with-platform-api-auth";
import { PlatformApiHttpError } from "../errors";
import { jsonDataResponse } from "../response";
import { sessionTenantId } from "./require-qep-permission";
import { getCommerceProvisionStatus } from "@/lib/commercial/commerce-provision-status";
import {
  acceptOrgMemberInvite,
  getOrgMemberByInviteToken,
} from "@/lib/iam/org-member-store";
import { switchActiveTenant } from "@/lib/identity/switch-active-tenant";

function appBaseUrl(): string {
  return (
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "http://127.0.0.1:3300"
  );
}

export async function handleGetCommerceProvisionStatus(
  _request: NextRequest,
  context: PlatformApiRequestContext,
) {
  const organisationId = sessionTenantId(context);
  return jsonDataResponse(getCommerceProvisionStatus(organisationId), context.tracing);
}

function isSafeOrganisationName(
  name: string | undefined,
  organisationId: string,
): string | undefined {
  const trimmed = name?.trim();
  if (!trimmed) return undefined;
  if (trimmed === organisationId) return undefined;
  if (/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(trimmed)) return undefined;
  return trimmed;
}

async function organisationNameForInvite(
  organisationId: string,
): Promise<string | undefined> {
  try {
    const tenants = await listPlatformTenants();
    const match = tenants.find((row) => row.tenantId === organisationId);
    return isSafeOrganisationName(match?.name, organisationId);
  } catch {
    return undefined;
  }
}

export async function lookupCommerceInvitePublic(token: string) {
  const member = getOrgMemberByInviteToken(token);
  if (!member) return null;
  const organisationName = await organisationNameForInvite(member.organisationId);
  return {
    email: member.email,
    organisationName,
    status: member.status,
  };
}

export async function handleAcceptCommerceInvite(
  _request: NextRequest,
  context: PlatformApiRequestContext,
  token: string,
) {
  const email = context.session.user.email?.trim().toLowerCase() ?? "";
  try {
    const member = acceptOrgMemberInvite({
      inviteToken: token,
      userId: context.serviceContext.userId,
      email,
    });
    try {
      const { ensureUserTenantMembership } =
        await import("@apzhub/platform-identity/postgres");
      await ensureUserTenantMembership({
        userId: context.serviceContext.userId,
        tenantId: member.organisationId,
      });
    } catch {
      /* File-ledger invite may reference an organisation not yet in Postgres. */
    }
    try {
      await switchActiveTenant({
        userId: context.serviceContext.userId,
        tenantId: member.organisationId,
      });
    } catch {
      /* Invitation is already accepted on the commerce ledger. */
    }
    return jsonDataResponse(
      {
        member: {
          membershipId: member.membershipId,
          status: member.status,
          email: member.email,
        },
        nextPath: "/workspace/home",
      },
      context.tracing,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message === "iam.invite.token_invalid") {
      throw new PlatformApiHttpError(404, { code: "NOT_FOUND", message });
    }
    if (message === "iam.invite.email_mismatch") {
      throw new PlatformApiHttpError(403, { code: "FORBIDDEN", message });
    }
    throw new PlatformApiHttpError(400, { code: "IAM_ERROR", message });
  }
}

export function invitePublicUrl(inviteToken: string | undefined): string | null {
  if (!inviteToken) return null;
  return `${appBaseUrl()}/invite/${inviteToken}`;
}
