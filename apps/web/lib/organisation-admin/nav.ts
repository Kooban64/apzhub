/**
 * Organisation Admin (Tenant Admin) navigation.
 * Customer-facing — never Platform Admin authority.
 */

import { ORG_ADMIN_SURFACE_PERMISSIONS } from "@/lib/organisation-admin/permissions";

export type OrganisationAdminNavGroupId = "root" | "organisation";

export type OrganisationAdminNavItem = {
  readonly id: string;
  readonly href: string;
  readonly label: string;
  readonly group: OrganisationAdminNavGroupId;
  /** Permission any-of required to show the item (empty = always for gated users). */
  readonly permissions: readonly string[];
  readonly implemented: boolean;
};

export const ORGANISATION_ADMIN_BASE = "/organisation-admin";

/** Gate permission — org-admin persona; not platform.nav.administration.view. */
export const ORGANISATION_ADMIN_PERMISSION = "identity.manage" as const;

export const ORGANISATION_ADMIN_NAV: readonly OrganisationAdminNavItem[] = [
  {
    id: "overview",
    href: ORGANISATION_ADMIN_BASE,
    label: "Overview",
    group: "root",
    permissions: [],
    implemented: true,
  },
  {
    id: "people",
    href: `${ORGANISATION_ADMIN_BASE}/people`,
    label: "People",
    group: "organisation",
    permissions: [...ORG_ADMIN_SURFACE_PERMISSIONS.people],
    implemented: true,
  },
  {
    id: "access",
    href: `${ORGANISATION_ADMIN_BASE}/access`,
    label: "Product access",
    group: "organisation",
    permissions: [...ORG_ADMIN_SURFACE_PERMISSIONS.rolesAccess],
    implemented: true,
  },
  {
    id: "subscription",
    href: `${ORGANISATION_ADMIN_BASE}/subscription`,
    label: "Subscription",
    group: "organisation",
    permissions: [...ORG_ADMIN_SURFACE_PERMISSIONS.products],
    implemented: true,
  },
  {
    id: "audit",
    href: `${ORGANISATION_ADMIN_BASE}/audit`,
    label: "Audit",
    group: "organisation",
    permissions: [...ORG_ADMIN_SURFACE_PERMISSIONS.audit],
    implemented: true,
  },
] as const;

export const ORGANISATION_ADMIN_GROUP_LABELS: Record<
  Exclude<OrganisationAdminNavGroupId, "root">,
  string
> = {
  organisation: "Organisation",
};

export function isOrganisationAdminPath(pathname: string): boolean {
  return (
    pathname === ORGANISATION_ADMIN_BASE ||
    pathname.startsWith(`${ORGANISATION_ADMIN_BASE}/`)
  );
}

export function isOrganisationAdminPersonAccessPath(pathname: string): boolean {
  const peopleBase = `${ORGANISATION_ADMIN_BASE}/people`;
  if (pathname === peopleBase || pathname === `${peopleBase}/`) return false;
  return pathname.startsWith(`${peopleBase}/`);
}

export function isOrganisationAdminNavItemActive(
  href: string,
  pathname: string,
): boolean {
  if (href === ORGANISATION_ADMIN_BASE) {
    return (
      pathname === ORGANISATION_ADMIN_BASE ||
      pathname === `${ORGANISATION_ADMIN_BASE}/` ||
      pathname.startsWith(`${ORGANISATION_ADMIN_BASE}/settings`)
    );
  }
  if (href === `${ORGANISATION_ADMIN_BASE}/people`) {
    return pathname === href || pathname === `${href}/`;
  }
  if (href === `${ORGANISATION_ADMIN_BASE}/access`) {
    return (
      pathname === href ||
      pathname.startsWith(`${href}/`) ||
      isOrganisationAdminPersonAccessPath(pathname)
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function organisationAdminNavLabel(pathname: string): string {
  if (isOrganisationAdminPersonAccessPath(pathname)) return "Product access";
  if (
    pathname === `${ORGANISATION_ADMIN_BASE}/people` ||
    pathname === `${ORGANISATION_ADMIN_BASE}/people/`
  ) {
    return "People";
  }
  if (pathname.startsWith(`${ORGANISATION_ADMIN_BASE}/access`)) return "Product access";
  if (pathname.startsWith(`${ORGANISATION_ADMIN_BASE}/roles-access`)) {
    return "Product access";
  }
  if (pathname.startsWith(`${ORGANISATION_ADMIN_BASE}/subscription`)) {
    return "Subscription";
  }
  if (pathname.startsWith(`${ORGANISATION_ADMIN_BASE}/products`)) return "Subscription";
  if (pathname.startsWith(`${ORGANISATION_ADMIN_BASE}/settings`)) return "Overview";
  const exact = ORGANISATION_ADMIN_NAV.find((item) => pathname === item.href);
  if (exact) return exact.label;
  const nested = [...ORGANISATION_ADMIN_NAV]
    .reverse()
    .find(
      (item) =>
        item.href !== ORGANISATION_ADMIN_BASE &&
        (pathname === item.href || pathname.startsWith(`${item.href}/`)),
    );
  return nested?.label ?? "Organisation";
}

/** Filter nav by granted permissions (empty permissions = visible to all gated users). */
export function filterOrganisationAdminNav(
  granted: readonly string[],
): readonly OrganisationAdminNavItem[] {
  const has = (required: string) =>
    granted.includes("*") ||
    granted.includes(required) ||
    granted.includes("tenant.*") ||
    granted.includes("identity.manage") ||
    [...granted].some((g) => g.endsWith(".*") && required.startsWith(g.slice(0, -1)));

  return ORGANISATION_ADMIN_NAV.filter((item) => {
    if (item.permissions.length === 0) return true;
    return item.permissions.some((p) => has(p));
  });
}
