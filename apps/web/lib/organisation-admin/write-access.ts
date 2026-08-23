/**
 * Organisation Admin Product Access writes — session tenant only.
 * Grants from products the Organisation already owns. Does not subscribe new SKUs.
 */

import { listProductRoles } from "@apzhub/platform-authorization";
import {
  deactivatePostgresRoleAssignment,
  listProductRoleAssignmentsForUser,
} from "@apzhub/platform-authorization/postgres";

import type { ProductKey } from "@/lib/commercial/catalogue";
import {
  listOrgProductSubscriptionsDurable,
  setUserProductGrantsDurable,
} from "@/lib/commercial/product-access-durable";
import {
  applyProductRoleChange,
  type ProductRoleAssignmentInput,
} from "@/lib/platform-admin/iam-write-service";

export type OrganisationMemberAccessSave = {
  readonly tenantId: string;
  readonly userId: string;
  readonly actorUserId: string;
  readonly assignments: readonly {
    readonly productKey: string;
    readonly roleId: string | null;
  }[];
};

export async function saveOrganisationMemberProductAccess(
  input: OrganisationMemberAccessSave,
): Promise<{ readonly failures: readonly string[] }> {
  const owned = new Set(
    (await listOrgProductSubscriptionsDurable(input.tenantId)).map((s) => s.productKey),
  );
  const catalogue = listProductRoles();
  const grantedKeys: ProductKey[] = [];
  const roles: ProductRoleAssignmentInput[] = [];
  const failures: string[] = [];

  for (const row of input.assignments) {
    if (!owned.has(row.productKey as ProductKey)) continue;
    if (!row.roleId) continue;
    const role = catalogue.find(
      (r) => r.roleId === row.roleId && r.productKey === row.productKey,
    );
    if (!role) {
      failures.push(`unknown_role:${row.productKey}`);
      continue;
    }
    grantedKeys.push(row.productKey as ProductKey);
    roles.push({ productKey: row.productKey, roleId: row.roleId });
  }

  await setUserProductGrantsDurable({
    organisationId: input.tenantId,
    userId: input.userId,
    productKeys: grantedKeys,
  });

  const current = await listProductRoleAssignmentsForUser({
    userId: input.userId,
    tenantId: input.tenantId,
  });
  const keepProducts = new Set(grantedKeys);
  for (const assignment of current) {
    if (!assignment.productKey) continue;
    if (keepProducts.has(assignment.productKey as ProductKey)) continue;
    try {
      await deactivatePostgresRoleAssignment({
        userId: input.userId,
        roleId: assignment.roleId,
        tenantId: input.tenantId,
        productKey: assignment.productKey,
        sourceKind: assignment.sourceKind,
      });
    } catch (error) {
      failures.push(
        `revoke_role:${assignment.productKey}:${error instanceof Error ? error.message : "failed"}`,
      );
    }
  }

  for (const role of roles) {
    try {
      await applyProductRoleChange({
        tenantId: input.tenantId,
        userId: input.userId,
        productKey: role.productKey,
        toRoleId: role.roleId,
      });
    } catch (error) {
      failures.push(
        `role:${role.productKey}:${error instanceof Error ? error.message : "failed"}`,
      );
    }
  }

  return { failures };
}
