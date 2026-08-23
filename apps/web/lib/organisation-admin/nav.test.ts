import { describe, expect, it } from "vitest";

import {
  filterOrganisationAdminNav,
  isOrganisationAdminNavItemActive,
  ORGANISATION_ADMIN_BASE,
  ORGANISATION_ADMIN_NAV,
  ORGANISATION_ADMIN_PERMISSION,
  organisationAdminNavLabel,
} from "./nav";

describe("organisation-admin nav", () => {
  it("gates on identity.manage, not platform admin permission", () => {
    expect(ORGANISATION_ADMIN_PERMISSION).toBe("identity.manage");
    expect(ORGANISATION_ADMIN_PERMISSION).not.toContain("platform.nav");
  });

  it("exposes a customer administration family only", () => {
    expect(ORGANISATION_ADMIN_NAV.map((i) => i.id)).toEqual([
      "overview",
      "people",
      "access",
      "subscription",
      "audit",
    ]);
    expect(ORGANISATION_ADMIN_NAV.every((i) => i.implemented)).toBe(true);
  });

  it("shows the customer family for org-admin grants", () => {
    const grants = [
      "identity.manage",
      "identity.read",
      "admin.operate",
      "admin.read",
      "user.*",
      "catalogue.read",
      "entitlement.read",
    ];
    const ids = filterOrganisationAdminNav(grants).map((i) => i.id);
    expect(ids).toEqual(["overview", "people", "access", "subscription", "audit"]);
    expect(ids).not.toContain("provisioning");
    expect(ids).not.toContain("teams");
  });

  it("still shows Overview when grants are empty (gated shell already passed)", () => {
    const ids = filterOrganisationAdminNav([]).map((i) => i.id);
    expect(ids).toEqual(["overview"]);
  });

  it("labels nested people and access routes", () => {
    expect(organisationAdminNavLabel(ORGANISATION_ADMIN_BASE)).toBe("Overview");
    expect(organisationAdminNavLabel(`${ORGANISATION_ADMIN_BASE}/people`)).toBe(
      "People",
    );
    expect(organisationAdminNavLabel(`${ORGANISATION_ADMIN_BASE}/people/u-1`)).toBe(
      "Product access",
    );
    expect(organisationAdminNavLabel(`${ORGANISATION_ADMIN_BASE}/access`)).toBe(
      "Product access",
    );
  });

  it("treats a person record as Product access, not the People list", () => {
    const people = `${ORGANISATION_ADMIN_BASE}/people`;
    const access = `${ORGANISATION_ADMIN_BASE}/access`;
    expect(isOrganisationAdminNavItemActive(people, people)).toBe(true);
    expect(isOrganisationAdminNavItemActive(people, `${people}/u-1`)).toBe(false);
    expect(isOrganisationAdminNavItemActive(access, `${people}/u-1`)).toBe(true);
    expect(isOrganisationAdminNavItemActive(access, access)).toBe(true);
  });
});
