/**
 * Ensure Better Auth demo users exist + Postgres authorization role assignments.
 */

import { ensureCredentialUser, getDb, user } from "@apzhub/config/db";
import { eq } from "drizzle-orm";
import {
  ensurePlatformTenantRow,
  seedDefaultAuthorizationRows,
  upsertPostgresRoleAssignment,
} from "@apzhub/platform-authorization/postgres";
import { hashPassword } from "better-auth/crypto";

import {
  DEMO_ORG_TENANT_ID,
  DEMO_PERSONAS,
  isDemoPersonasEnabled,
  type DemoPersona,
} from "@/lib/demo/demo-personas";
import {
  setUserProductGrants,
  startPlanProductSubscriptions,
} from "@/lib/commercial/product-access";
import {
  ensureOrgProductSubscriptionsDurable,
  setUserProductGrantsDurable,
} from "@/lib/commercial/product-access-durable";
import type { ProductKey } from "@/lib/commercial/catalogue";
import {
  ensureApzorOrdinarySubscriptions,
  subscribeOrganisationToPackage,
  subscribeOrganisationToSuites,
} from "@/lib/commercial/provisioning";

async function ensureDemoTenants(): Promise<void> {
  await ensurePlatformTenantRow({
    tenantId: "t0000001-0000-4000-8000-000000000001",
    slug: "apzhub-platform",
    name: "APZHUB Platform",
  });
  await ensurePlatformTenantRow({
    tenantId: DEMO_ORG_TENANT_ID,
    slug: "demo-org",
    name: "Demo Organisation",
  });
  await ensurePlatformTenantRow({
    tenantId: "t-individual-self",
    slug: "individual-self",
    name: "Individual Self",
  });
}

async function existingUserId(email: string): Promise<string | undefined> {
  const rows = await getDb()
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email.trim().toLowerCase()))
    .limit(1);
  return rows[0]?.id;
}

async function ensureAuthUser(persona: DemoPersona): Promise<string> {
  const existing = await existingUserId(persona.email);
  if (existing) return existing;
  const passwordHash = await hashPassword(persona.password);
  const result = await ensureCredentialUser({
    email: persona.email,
    name: persona.name,
    passwordHash,
    activeTenantId: persona.tenantId,
    emailVerified: true,
  });
  return result.userId;
}

async function assignPersonaRoles(userId: string, persona: DemoPersona): Promise<void> {
  await upsertPostgresRoleAssignment({
    userId,
    roleId: persona.roleId,
    tenantId: persona.tenantId,
  });

  if (persona.kind === "superadmin") {
    await upsertPostgresRoleAssignment({
      userId,
      roleId: "role-platform-admin",
      tenantId: persona.tenantId,
    });
  }

  if (
    persona.kind === "org_admin" ||
    persona.kind === "individual" ||
    persona.kind === "superadmin" ||
    persona.kind === "platform_admin" ||
    persona.kind === "org_member"
  ) {
    await upsertPostgresRoleAssignment({
      userId,
      roleId: "role-qep-operator",
      tenantId: persona.tenantId,
      productKey: "apzqep",
    });
  }

  // Baseline tenant member so home/nav remain usable.
  await upsertPostgresRoleAssignment({
    userId,
    roleId: "role-tenant-member",
    tenantId: persona.tenantId,
  });
}

async function seedProductAccess(persona: DemoPersona, userId: string): Promise<void> {
  if (
    persona.kind !== "org_admin" &&
    persona.kind !== "org_member" &&
    persona.kind !== "individual" &&
    persona.kind !== "superadmin" &&
    persona.kind !== "platform_admin"
  ) {
    return;
  }
  try {
    startPlanProductSubscriptions({
      organisationId: persona.tenantId,
      planId: persona.kind === "individual" ? "plan.individual" : "plan.business",
      status: "active",
      grantUserId: persona.kind === "org_member" ? undefined : userId,
    });
    const productKeys = new Set<ProductKey>([
      "qep",
      "projects",
      "pentest",
      "support",
      "time",
      "analytics",
      "workflow",
      "documents",
      "knowledge",
    ]);
    setUserProductGrants({
      organisationId: persona.tenantId,
      userId,
      productKeys: [...productKeys],
    });
    await ensureOrgProductSubscriptionsDurable({
      organisationId: persona.tenantId,
      productKeys: [...productKeys],
    });
    await setUserProductGrantsDurable({
      organisationId: persona.tenantId,
      userId,
      productKeys: [...productKeys],
    });
  } catch {
    /* ignore seed races */
  }
}

let demoPersonaSeed:
  | Promise<{
      readonly ok: boolean;
      readonly seeded: number;
      readonly disabled?: boolean;
    }>
  | undefined;

export async function refreshDemoPersonaAccess(personaId: string): Promise<void> {
  const persona = DEMO_PERSONAS.find((item) => item.id === personaId);
  if (!persona) return;
  const userId = await existingUserId(persona.email);
  if (!userId) return;
  await seedProductAccess(persona, userId);
}

export async function ensureDemoPersonasSeeded(): Promise<{
  readonly ok: boolean;
  readonly seeded: number;
  readonly disabled?: boolean;
}> {
  if (!isDemoPersonasEnabled()) {
    return { ok: false, seeded: 0, disabled: true };
  }
  if (!demoPersonaSeed) {
    demoPersonaSeed = seedDemoPersonas().catch((error: unknown) => {
      demoPersonaSeed = undefined;
      throw error;
    });
  }
  return demoPersonaSeed;
}

async function seedDemoPersonas(): Promise<{
  readonly ok: boolean;
  readonly seeded: number;
  readonly disabled?: boolean;
}> {
  if (!isDemoPersonasEnabled()) {
    return { ok: false, seeded: 0, disabled: true };
  }

  await seedDefaultAuthorizationRows();
  await ensureDemoTenants();
  // Phase A — APZOR is an ordinary tenant (no free-all special path).
  ensureApzorOrdinarySubscriptions();

  // Demo org gets QA suite + first APZPRD slice (Projects) before user grants.
  subscribeOrganisationToSuites({
    organisationId: DEMO_ORG_TENANT_ID,
    suiteIds: ["qa"],
    planId: "plan.business",
  });
  subscribeOrganisationToPackage({
    organisationId: DEMO_ORG_TENANT_ID,
    packageId: "pkg.apzprd.projects",
    planId: "plan.business",
  });
  subscribeOrganisationToPackage({
    organisationId: DEMO_ORG_TENANT_ID,
    packageId: "pkg.apzprd.service",
    planId: "plan.business",
  });
  subscribeOrganisationToPackage({
    organisationId: DEMO_ORG_TENANT_ID,
    packageId: "pkg.apzprd.time",
    planId: "plan.business",
  });
  subscribeOrganisationToPackage({
    organisationId: DEMO_ORG_TENANT_ID,
    packageId: "pkg.apzprd.delivery",
    planId: "plan.business",
  });
  subscribeOrganisationToPackage({
    organisationId: DEMO_ORG_TENANT_ID,
    packageId: "pkg.apzprd.operations",
    planId: "plan.business",
  });
  subscribeOrganisationToPackage({
    organisationId: DEMO_ORG_TENANT_ID,
    packageId: "pkg.apzprd.workspace",
    planId: "plan.business",
  });
  subscribeOrganisationToPackage({
    organisationId: DEMO_ORG_TENANT_ID,
    packageId: "pkg.apzpen.starter",
    planId: "plan.business",
  });
  subscribeOrganisationToPackage({
    organisationId: "t-individual-self",
    packageId: "pkg.apzprd.projects",
    planId: "plan.individual",
  });
  subscribeOrganisationToPackage({
    organisationId: "t-individual-self",
    packageId: "pkg.apzprd.service",
    planId: "plan.individual",
  });
  subscribeOrganisationToPackage({
    organisationId: "t-individual-self",
    packageId: "pkg.apzprd.time",
    planId: "plan.individual",
  });
  subscribeOrganisationToPackage({
    organisationId: "t-individual-self",
    packageId: "pkg.apzprd.delivery",
    planId: "plan.individual",
  });
  subscribeOrganisationToPackage({
    organisationId: "t-individual-self",
    packageId: "pkg.apzprd.operations",
    planId: "plan.individual",
  });
  subscribeOrganisationToPackage({
    organisationId: "t-individual-self",
    packageId: "pkg.apzpen.starter",
    planId: "plan.individual",
  });

  let seeded = 0;
  for (const persona of DEMO_PERSONAS) {
    const userId = await ensureAuthUser(persona);
    try {
      const { ensureUserTenantMembership } =
        await import("@apzhub/platform-identity/postgres");
      await ensureUserTenantMembership({
        userId,
        tenantId: persona.tenantId,
      });
    } catch {
      /* identity table may be unavailable in some test profiles */
    }
    await assignPersonaRoles(userId, persona);
    await seedProductAccess(persona, userId);
    seeded += 1;
  }

  // Promote classic e2e / dogfood user when present (roles + product grants).
  try {
    const classic = {
      ...DEMO_PERSONAS[0]!,
      email: "dev@apzhub.local",
      name: "Dev Super Admin",
    };
    const existing = await existingUserId(classic.email);
    const { userId } = existing
      ? { userId: existing }
      : await ensureCredentialUser({
          email: classic.email,
          name: classic.name,
          passwordHash: await hashPassword("DevPassword123!"),
          activeTenantId: classic.tenantId,
          emailVerified: true,
        });
    await assignPersonaRoles(userId, classic);
    await seedProductAccess(classic, userId);
  } catch {
    /* optional */
  }

  return { ok: true, seeded };
}
