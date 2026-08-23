"use client";

import { signOut, useSession } from "@apzhub/auth";
import { WorkbenchShellLayout, type SidebarItem } from "@apzhub/ui";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";

import { ProductWorkspaceChrome } from "@/components/shell/product-workspace-chrome";
import { WorkbenchHeader } from "@/components/shell/workbench-header";
import { WorkbenchAccountMenu } from "@/components/shell/workbench-account-menu";
import {
  filterOrganisationAdminNav,
  isOrganisationAdminNavItemActive,
  ORGANISATION_ADMIN_BASE,
  organisationAdminNavLabel,
} from "@/lib/organisation-admin/nav";
import { composeWorkbenchRail } from "@/lib/workbench/compose-workbench-rail";
import { PRODUCTIVITY_PRODUCTS } from "@/lib/workbench/compose-workbench-rail";

async function fetchHomeContext(): Promise<{
  readonly productKeys: readonly string[];
  readonly organisationName?: string;
}> {
  const res = await fetch("/api/v1/me/home-context", { cache: "no-store" });
  const body = (await res.json()) as {
    data?: {
      entitlements?: { productKeys?: readonly string[] };
      organisationName?: string;
      tenantName?: string;
    };
  };
  if (!res.ok) return { productKeys: [] };
  return {
    productKeys: body.data?.entitlements?.productKeys ?? [],
    organisationName: body.data?.organisationName ?? body.data?.tenantName,
  };
}

export function OrganisationAdminShell({
  tenantName,
  userName,
  userEmail,
  permissions,
  children,
}: {
  readonly tenantName?: string;
  readonly userName?: string;
  readonly userEmail?: string;
  readonly permissions: readonly string[];
  readonly children: ReactNode;
}) {
  const pathname = usePathname() ?? ORGANISATION_ADMIN_BASE;
  const router = useRouter();
  const { data: session } = useSession();
  const contextQ = useQuery({
    queryKey: ["me", "home-context", "org-admin-frame"],
    queryFn: fetchHomeContext,
    staleTime: 30_000,
  });

  const orgLabel =
    tenantName?.trim() || contextQ.data?.organisationName?.trim() || "Organisation";
  const nav = filterOrganisationAdminNav(permissions);
  const sectionLabel = organisationAdminNavLabel(pathname);

  const rail = useMemo(
    () =>
      composeWorkbenchRail({
        activityBarItems: [],
        sidebarItems: [],
        effectiveProducts: contextQ.data?.productKeys ?? [],
        pathname,
        canAdministerOrganisation: true,
      }),
    [contextQ.data?.productKeys, pathname],
  );

  const workspaceItems: SidebarItem[] = nav.map((item) => ({
    id: item.id,
    label: item.label,
    active: isOrganisationAdminNavItemActive(item.href, pathname),
  }));

  async function handleSignOut() {
    await signOut();
    router.push("/login");
    router.refresh();
  }

  function handleRailSelect(id: string) {
    if (id === "home") {
      router.push("/workspace/home");
      return;
    }
    if (id === "quality") {
      router.push("/workspace/qep");
      return;
    }
    if (id === "security") {
      router.push("/workspace/pen");
      return;
    }
    if (id === "org-admin") {
      router.push(ORGANISATION_ADMIN_BASE);
      return;
    }
    const product = PRODUCTIVITY_PRODUCTS.find((row) => row.key === id);
    if (product) router.push(product.href);
  }

  function handleFooterSelect(id: string) {
    if (id === "org-admin") {
      router.push(ORGANISATION_ADMIN_BASE);
      return;
    }
    router.push("/workspace/personalisation");
  }

  function handleWorkspaceNav(id: string) {
    const item = nav.find((row) => row.id === id);
    if (item) router.push(item.href);
  }

  return (
    <div data-testid="organisation-admin-shell">
      <WorkbenchShellLayout
        activityBarItems={[...rail.primary]}
        onActivityBarSelect={handleRailSelect}
        activityBarFooterItems={[...rail.footer]}
        onActivityBarFooterSelect={handleFooterSelect}
        railVariant="labeled"
        railSections={rail.sections}
        hideContextSidebar
        hideBottomPanel
        hideInspector
        sidebarTitle="Organisation"
        sidebarItems={[]}
        header={
          <WorkbenchHeader
            organisation={
              <span data-testid="organisation-admin-header-org">{orgLabel}</span>
            }
            userName={userName ?? session?.user?.name ?? userEmail}
            onSignOut={() => void handleSignOut()}
            accountMenu={
              <WorkbenchAccountMenu
                userName={userName ?? session?.user?.name}
                userEmail={userEmail ?? session?.user?.email}
                showOrgAdmin
                onSignOut={() => void handleSignOut()}
              />
            }
          />
        }
        mobileNav={
          <nav
            className="flex h-14 shrink-0 items-center justify-around overflow-x-auto border-t border-slate-200 bg-white md:hidden"
            data-testid="organisation-admin-mobile-nav"
            aria-label="APZHUB"
          >
            {nav.map((item) => (
              <button
                key={item.id}
                type="button"
                className="flex min-h-11 min-w-11 items-center justify-center px-2 text-[11px] text-slate-600"
                onClick={() => router.push(item.href)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        }
      >
        <ProductWorkspaceChrome
          title="Organisation"
          items={workspaceItems}
          presentation="tabs"
          onSelect={handleWorkspaceNav}
          navTestIdPrefix="organisation-admin-nav"
        >
          <div className="sr-only" aria-live="polite">
            {sectionLabel}
          </div>
          <span className="sr-only" data-testid="organisation-admin-org-name">
            {orgLabel}
          </span>
          {children}
        </ProductWorkspaceChrome>
      </WorkbenchShellLayout>
    </div>
  );
}
