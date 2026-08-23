import { describe, expect, it } from "vitest";

import { FORBIDDEN_PROVIDER_LEAKS } from "./product-labels";
import { ORG_ADMIN_SURFACE_PERMISSIONS } from "./permissions";
import { filterOrganisationAdminNav, ORGANISATION_ADMIN_NAV } from "./nav";
import { TENANT_BUSINESS_INTEGRATION_CATALOGUE } from "./build-integrations";

describe("organisation-admin block 3 contracts", () => {
  it("marks all customer Organisation Admin nav items implemented", () => {
    const deferred = ORGANISATION_ADMIN_NAV.filter((i) => !i.implemented);
    expect(deferred).toEqual([]);
    expect(ORGANISATION_ADMIN_NAV.map((i) => i.id)).toEqual([
      "home",
      "people",
      "access",
      "organisation",
      "subscription",
      "audit",
    ]);
  });

  it("keeps surface-specific permission catalogue keys (not a new RBAC system)", () => {
    expect([...ORG_ADMIN_SURFACE_PERMISSIONS.workspaceSettings]).toContain(
      "admin.operate",
    );
    expect([...ORG_ADMIN_SURFACE_PERMISSIONS.integrations]).toContain("admin.operate");
    expect([...ORG_ADMIN_SURFACE_PERMISSIONS.security]).toContain("admin.read");
    expect([...ORG_ADMIN_SURFACE_PERMISSIONS.audit]).toContain("admin.read");
    expect([...ORG_ADMIN_SURFACE_PERMISSIONS.settings]).toContain("admin.operate");
  });

  it("does not expose Help or provisioning as everyday customer nav", () => {
    const ids = filterOrganisationAdminNav(["identity.manage"]).map((i) => i.id);
    expect(ids).not.toContain("help");
    expect(ids).not.toContain("provisioning");
  });

  it("business integrations catalogue excludes engine providers", () => {
    const blob = TENANT_BUSINESS_INTEGRATION_CATALOGUE.map(
      (i) => `${i.name} ${i.description} ${i.id}`,
    ).join(" ");
    for (const leak of FORBIDDEN_PROVIDER_LEAKS) {
      expect(blob.toLowerCase().includes(leak.toLowerCase())).toBe(false);
    }
    expect(
      TENANT_BUSINESS_INTEGRATION_CATALOGUE.every((i) => i.status === "not_configured"),
    ).toBe(true);
  });

  it("customer nav does not include platform administration surfaces", () => {
    const ids = filterOrganisationAdminNav([
      "identity.manage",
      "entitlement.read",
      "team.*",
      "admin.operate",
      "admin.read",
      "workspace.*",
    ]).map((i) => i.id);
    expect(ids).toContain("people");
    expect(ids).toContain("access");
    expect(ids).toContain("subscription");
    expect(ids).toContain("audit");
    expect(ids).not.toContain("workspace-settings");
    expect(ids).not.toContain("integrations");
    expect(ids).not.toContain("security");
    expect(ids).not.toContain("provisioning");
  });

  it("documents that APIs require identity.manage gate before surface keys", () => {
    expect(ORG_ADMIN_SURFACE_PERMISSIONS.workspaceSettings).not.toContain(
      "workspace.*",
    );
  });
});
