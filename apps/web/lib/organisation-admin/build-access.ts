/**
 * Organisation Admin Access — Person → Products → Role.
 */

import { listProductRoles } from "@apzhub/platform-authorization";
import { listProductRoleAssignmentsForUser } from "@apzhub/platform-authorization/postgres";

import {
  listAllUserProductGrantsForOrgDurable,
  listOrgProductSubscriptionsDurable,
} from "@/lib/commercial/product-access-durable";
import { buildOrganisationAdminPeople } from "@/lib/organisation-admin/build-people";
import { orgAdminProductLabel } from "@/lib/organisation-admin/product-labels";

export type OrganisationAdminPersonAccess = {
  readonly userId: string;
  readonly displayName: string;
  readonly email: string;
  readonly status: string;
  readonly href: string;
  readonly products: readonly {
    readonly productKey: string;
    readonly productLabel: string;
    readonly roleId: string | null;
    readonly roleName: string;
  }[];
};

export type OrganisationAdminAccessPayload = {
  readonly tenant: { readonly tenantId: string; readonly name: string };
  readonly orgProducts: readonly {
    readonly productKey: string;
    readonly productLabel: string;
    readonly roles: readonly { readonly roleId: string; readonly roleName: string }[];
  }[];
  readonly people: readonly OrganisationAdminPersonAccess[];
};

export async function buildOrganisationAdminAccess(
  tenantId: string,
): Promise<OrganisationAdminAccessPayload | null> {
  const peoplePayload = await buildOrganisationAdminPeople(tenantId);
  if (!peoplePayload) return null;

  const catalogue = listProductRoles();
  const subs = await listOrgProductSubscriptionsDurable(tenantId);
  const orgProducts = subs.map((s) => ({
    productKey: s.productKey,
    productLabel: orgAdminProductLabel(s.productKey),
    roles: catalogue
      .filter((r) => r.productKey === s.productKey)
      .map((r) => ({ roleId: r.roleId, roleName: r.name })),
  }));

  const grants = await listAllUserProductGrantsForOrgDurable(tenantId);
  const grantsByUser = new Map<string, Set<string>>();
  for (const g of grants) {
    const set = grantsByUser.get(g.userId) ?? new Set<string>();
    set.add(g.productKey);
    grantsByUser.set(g.userId, set);
  }

  const people: OrganisationAdminPersonAccess[] = [];
  for (const member of peoplePayload.users) {
    const assignments = await listProductRoleAssignmentsForUser({
      userId: member.userId,
      tenantId,
    }).catch(() => []);
    const roleByProduct = new Map(
      assignments.filter((a) => a.productKey).map((a) => [a.productKey, a] as const),
    );
    const userGrants = grantsByUser.get(member.userId) ?? new Set<string>();
    people.push({
      userId: member.userId,
      displayName: member.displayName,
      email: member.email,
      status: member.status,
      href: member.href,
      products: orgProducts.map((product) => {
        const granted = userGrants.has(product.productKey);
        const role = roleByProduct.get(product.productKey);
        return {
          productKey: product.productKey,
          productLabel: product.productLabel,
          roleId: granted ? (role?.roleId ?? null) : null,
          roleName: granted ? (role?.roleName ?? "Access") : "No access",
        };
      }),
    });
  }

  return {
    tenant: {
      tenantId: peoplePayload.tenant.tenantId,
      name: peoplePayload.tenant.name,
    },
    orgProducts,
    people,
  };
}
