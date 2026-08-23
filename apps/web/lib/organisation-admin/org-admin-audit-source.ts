/**
 * APE-Audit sources for Organisation Admin — existing identity and Product Access SoRs.
 */

import type {
  PlatformAuditEvent,
  PlatformAuditListQuery,
  PlatformAuditSourceProvider,
} from "@apzhub/platform-audit";

import { listAllUserProductGrantsForOrgDurable } from "@/lib/commercial/product-access-durable";
import { listOrgMembers } from "@/lib/iam/org-member-store";

export function createOrganisationMemberAuditProvider(
  organisationId: string,
): PlatformAuditSourceProvider {
  return {
    source: "identity",
    async list(query: PlatformAuditListQuery): Promise<readonly PlatformAuditEvent[]> {
      if (query.tenantId !== organisationId) return [];
      return listOrgMembers({ organisationId }).map((member) => ({
        id: `org-member-${member.membershipId}`,
        tenantId: organisationId,
        source: "identity" as const,
        action:
          member.status === "invited"
            ? "organisation.member.invited"
            : `organisation.member.${member.status}`,
        actorUserId: member.invitedBy,
        occurredAt: member.updatedAt,
        summary: `${member.email} · ${member.status}`,
        detail: {
          email: member.email,
          status: member.status,
        },
      }));
    },
  };
}

export function createOrganisationProductAccessAuditProvider(
  organisationId: string,
): PlatformAuditSourceProvider {
  return {
    source: "administration",
    async list(query: PlatformAuditListQuery): Promise<readonly PlatformAuditEvent[]> {
      if (query.tenantId !== organisationId) return [];
      const grants = await listAllUserProductGrantsForOrgDurable(organisationId);
      return grants.map((grant) => ({
        id: `product-grant-${grant.grantId}`,
        tenantId: organisationId,
        source: "administration" as const,
        product: grant.productKey,
        action: "organisation.product_access.granted",
        occurredAt: grant.updatedAt,
        summary: `${grant.productKey} granted`,
        detail: {
          userId: grant.userId,
          productKey: grant.productKey,
        },
      }));
    },
  };
}
