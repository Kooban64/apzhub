"use client";

import { House, ListTodo, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { signOut, useSession } from "@apzhub/auth";
import type { ActivityBarItem, SidebarItem } from "@apzhub/ui";
import {
  useActivityBarPresentation,
  useSidebarPresentation,
  useViewState,
  useWorkbenchNavigationActions,
  useWorkbenchState,
} from "@apzhub/workbench-framework/react";
import { DesktopShell, WorkbenchNotifications } from "@apzhub/workspace";
import { TenantSwitcher } from "@/components/operator/tenant-switcher";
import { WorkbenchHeader } from "@/components/shell/workbench-header";
import { WorkbenchAccountMenu } from "@/components/shell/workbench-account-menu";
import { ProductWorkspaceChrome } from "@/components/shell/product-workspace-chrome";
import { RoutedWorkspace } from "@/components/workbench-routed-workspace";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { LandingPageRedirect } from "@/components/personalisation/landing-page-redirect";
import { RecentTracker } from "@/components/personalisation/recent-tracker";
import { isPersonalisationRoute } from "@/lib/personalisation/routes";
import { isActivityRoute } from "@/lib/unified-activity/routes";
import { WorkbenchOperatorRedirect } from "@/components/operator/operator-gate";
import { GlobalTimeTimer } from "@/components/time/global-time-timer";
import { useE2eActivityTimelinePresentationRefresh } from "@/lib/e2e-activity-timeline-presentation-refresh";
import {
  isPlatformOperationsRoute,
  resolvePlatformOperationsSection,
} from "@/lib/platform-operations/routes";
import { isAdministrationRoute } from "@/lib/administration/routes";
import { isBillingRoute } from "@/lib/billing/routes";
import { isDocumentsRoute } from "@/lib/documents/routes";
import { isIdentityRoute } from "@/lib/identity/routes";
import { isNotificationsRoute } from "@/lib/notifications/routes";
import { isConfigurationRoute } from "@/lib/configuration/routes";
import { isObserveRoute } from "@/lib/observe/routes";
import { isMetricsRoute } from "@/lib/metrics/routes";
import { isReportingRoute } from "@/lib/reporting/routes";
import { isSearchRoute } from "@/lib/search/routes";
import { isProjectsRoute } from "@/lib/projects/routes";
import { isSupportRoute } from "@/lib/support/routes";
import { isTestingRoute } from "@/lib/testing/routes";
import { isAnalyticsRoute } from "@/lib/analytics/routes";
import { isKnowledgeRoute } from "@/lib/knowledge/routes";
import { isTimeRoute } from "@/lib/time/routes";
import { isWorkflowRoute } from "@/lib/workflow/routes";
import { isWorkflowEngineRoute, isWorkflowsRoute } from "@/lib/workflows/routes";
import { isQepWorkspaceRoute } from "@/lib/qep/routes";
import { isApzpenWorkbenchRoute } from "@/lib/apzpen/workbench-routes";
import { isSourceWorkspaceRoute } from "@/lib/source/routes";
import { resolveCommandPaletteMode } from "@/lib/resolve-command-palette-mode";
import { composeWorkbenchRail } from "@/lib/workbench/compose-workbench-rail";
import { resolveApzprdSidebarHref } from "@/lib/workbench/compose-apzprd-sidebars";
import { resolvePenSidebarHref } from "@/lib/workbench/compose-pen-sidebars";
import {
  resolveQepSidebarHref,
  isQepSidebarSectionId,
} from "@/lib/workbench/compose-qep-sidebars";
import { QepApplicationProvider } from "@/lib/qep/qep-application-context";
import {
  QepApplicationLoader,
  QepApplicationSelector,
  QepCreateMenu,
  QepEnvironmentSelector,
} from "@/components/qep/qep-header-controls";
import {
  WorkbenchInspectorProvider,
  useWorkbenchInspector,
} from "@/lib/workbench/workbench-inspector";

async function fetchEffectiveProducts(): Promise<{
  readonly productKeys: readonly string[];
  readonly organisationName?: string;
  readonly tenantId?: string | null;
  readonly kind?: string;
  readonly permissions?: readonly string[];
  readonly canAdministerOrganisation?: boolean;
}> {
  const res = await fetch("/api/v1/me/home-context", { cache: "no-store" });
  const body = (await res.json()) as {
    data?: {
      entitlements?: { productKeys?: readonly string[] };
      organisationName?: string;
      tenantName?: string;
      tenantId?: string | null;
      kind?: string;
      permissions?: readonly string[];
      canAdministerOrganisation?: boolean;
    };
  };
  if (!res.ok) return { productKeys: [] };
  return {
    productKeys: body.data?.entitlements?.productKeys ?? [],
    organisationName: body.data?.organisationName ?? body.data?.tenantName,
    tenantId: body.data?.tenantId,
    kind: body.data?.kind,
    permissions: body.data?.permissions,
    canAdministerOrganisation: body.data?.canAdministerOrganisation === true,
  };
}

async function fetchSourceCapabilities(): Promise<{
  readonly canRead: boolean;
  readonly canWrite: boolean;
}> {
  const res = await fetch("/api/v1/source/capabilities", { cache: "no-store" });
  const body = (await res.json()) as {
    data?: { canRead?: boolean; canWrite?: boolean };
  };
  if (!res.ok) return { canRead: false, canWrite: false };
  return {
    canRead: body.data?.canRead === true,
    canWrite: body.data?.canWrite === true,
  };
}

export function WorkbenchPage() {
  return (
    <WorkbenchInspectorProvider>
      <QepApplicationProvider>
        <WorkbenchPageInner />
      </QepApplicationProvider>
    </WorkbenchInspectorProvider>
  );
}

function WorkbenchPageInner() {
  const router = useRouter();
  const pathname = usePathname() ?? "/workspace/home";
  const searchParams = useSearchParams();
  const commandPaletteMode = resolveCommandPaletteMode(searchParams.get("paletteMode"));
  const [activityTimelineRenderKey, setActivityTimelineRenderKey] = useState(0);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [railOverride, setRailOverride] = useState<string | undefined>();
  const inspector = useWorkbenchInspector();
  const refreshActivityTimelinePresentation = useCallback(() => {
    setActivityTimelineRenderKey((key) => key + 1);
  }, []);
  useE2eActivityTimelinePresentationRefresh({
    onRefresh: refreshActivityTimelinePresentation,
  });
  const { data: session } = useSession();
  const activityBarPresentation = useActivityBarPresentation();
  const sidebarPresentation = useSidebarPresentation();
  const viewState = useViewState();
  const workbenchState = useWorkbenchState();
  const {
    selectActivityBarItem,
    selectSidebarItem,
    activateViewForRoute,
    clearSession,
  } = useWorkbenchNavigationActions();

  const entitlementsQ = useQuery({
    queryKey: ["me", "home-context", "workbench-rail"],
    queryFn: fetchEffectiveProducts,
    staleTime: 30_000,
  });

  const sourceCapabilitiesQ = useQuery({
    queryKey: ["source-workspace", "capabilities", "workbench-rail"],
    queryFn: fetchSourceCapabilities,
  });

  const hasSourceAccess = sourceCapabilitiesQ.data?.canRead === true;

  const legacyActivityBarItems = useMemo<ActivityBarItem[]>(
    () =>
      activityBarPresentation.map((item) => ({
        id: item.id,
        label: item.label,
        icon: item.icon,
        active: item.active,
        ariaLabel: item.ariaLabel,
      })),
    [activityBarPresentation],
  );

  const legacySidebarItems = useMemo<SidebarItem[]>(
    () =>
      sidebarPresentation.map((item) => ({
        id: item.id,
        label: item.label,
        icon: item.icon,
        active: item.active,
      })),
    [sidebarPresentation],
  );

  const rail = useMemo(
    () =>
      composeWorkbenchRail({
        activityBarItems: legacyActivityBarItems,
        sidebarItems: legacySidebarItems,
        effectiveProducts: entitlementsQ.data?.productKeys ?? [],
        pathname,
        activeRailId: railOverride,
        hasSourceAccess,
        permissions: entitlementsQ.data?.permissions,
        canAdministerOrganisation:
          entitlementsQ.data?.canAdministerOrganisation === true ||
          entitlementsQ.data?.kind === "org_admin" ||
          entitlementsQ.data?.kind === "superadmin",
      }),
    [
      legacyActivityBarItems,
      legacySidebarItems,
      entitlementsQ.data?.productKeys,
      entitlementsQ.data?.permissions,
      entitlementsQ.data?.canAdministerOrganisation,
      entitlementsQ.data?.kind,
      pathname,
      railOverride,
      hasSourceAccess,
    ],
  );

  useEffect(() => {
    setRailOverride(undefined);
    inspector.clearSelection();
    // Clear selection when navigating; intentionally omit inspector from deps.
  }, [pathname]);

  const contextMenuInput = useMemo(
    () => ({
      selectionMode: workbenchState.selection.mode,
      contextTypes: workbenchState.selection.items.map((item) => item.kind),
    }),
    [workbenchState.selection.items, workbenchState.selection.mode],
  );

  const activeView = useMemo(
    () => viewState.openViews.find((view) => view.viewId === viewState.focusedViewId),
    [viewState.focusedViewId, viewState.openViews],
  );

  useEffect(() => {
    activateViewForRoute(pathname);
  }, [pathname, activateViewForRoute]);

  const previousActiveViewRoute = useRef<string | undefined>(undefined);
  useEffect(() => {
    const nextRoute = activeView?.route;
    if (!nextRoute) return;

    const previousRoute = previousActiveViewRoute.current;
    previousActiveViewRoute.current = nextRoute;

    if (previousRoute === undefined || previousRoute === nextRoute) {
      return;
    }
    if (pathname === nextRoute) return;
    if (pathname.startsWith(`${nextRoute}/`)) return;
    router.push(nextRoute);
  }, [activeView?.route, pathname, router]);

  async function handleSignOut() {
    if (session?.user.id) {
      await clearSession(session.user.id);
    }
    await signOut();
    router.push("/login");
    router.refresh();
  }

  function handleRailSelect(id: string) {
    setRailOverride(id);
    switch (id) {
      case "home":
        router.push("/workspace/home");
        return;
      case "quality":
        router.push("/workspace/qep");
        return;
      case "security":
        router.push("/workspace/pen");
        return;
      case "source":
        router.push("/workspace/source");
        return;
      case "org-admin":
        router.push("/organisation-admin");
        return;
      case "more":
        return;
      default: {
        const product = rail.productivityProducts.find((p) => p.key === id);
        if (product) {
          router.push(product.href);
          return;
        }
        const legacy = legacyActivityBarItems.find((i) => i.id === id);
        if (legacy) selectActivityBarItem(id);
      }
    }
  }

  function handleFooterSelect(id: string) {
    if (id === "org-admin") {
      router.push("/organisation-admin");
      return;
    }
    if (id === "help") {
      router.push("/workspace/personalisation");
      return;
    }
    if (id === "settings") {
      router.push("/workspace/personalisation");
      return;
    }
    if (id === "account") {
      router.push("/workspace/personalisation");
    }
  }

  function handleSidebarSelect(id: string) {
    if (
      id.startsWith("prd-sep-") ||
      id.includes("-sep-") ||
      isQepSidebarSectionId(id)
    ) {
      return;
    }
    if (id === "nav-home") {
      router.push("/workspace/home");
      return;
    }
    if (id === "nav-assigned") {
      router.push("/workspace/my-work");
      return;
    }
    if (id === "nav-activity") {
      router.push("/workspace/activity");
      return;
    }
    if (id === "source-repos") {
      router.push("/workspace/source");
      return;
    }
    if (id === "source-changes") {
      router.push("/workspace/source/changes");
      return;
    }
    const qepHref = resolveQepSidebarHref(id);
    if (qepHref) {
      router.push(qepHref);
      return;
    }
    const penHref = resolvePenSidebarHref(id);
    if (penHref) {
      router.push(penHref);
      return;
    }
    const apzprdHref = resolveApzprdSidebarHref(id, rail.productivityProducts);
    if (apzprdHref) {
      router.push(apzprdHref);
      return;
    }
    selectSidebarItem(id);
  }

  const operationsSection = isPlatformOperationsRoute(pathname)
    ? resolvePlatformOperationsSection(pathname)
    : null;
  const projectsActive = isProjectsRoute(pathname);
  const timeActive = isTimeRoute(pathname);
  const analyticsActive = isAnalyticsRoute(pathname);
  const knowledgeActive = isKnowledgeRoute(pathname);
  const supportActive = isSupportRoute(pathname);
  const testingActive = isTestingRoute(pathname);
  const reportingActive = isReportingRoute(pathname);
  const documentsActive = isDocumentsRoute(pathname);
  const workflowActive = isWorkflowRoute(pathname);
  const workflowEngineActive = isWorkflowEngineRoute(pathname);
  const workflowsActive = isWorkflowsRoute(pathname);
  const notificationsActive = isNotificationsRoute(pathname);
  const activityActive = isActivityRoute(pathname);
  const personalisationActive = isPersonalisationRoute(pathname);
  const configurationActive = isConfigurationRoute(pathname);
  const identityActive = isIdentityRoute(pathname);
  const observeActive = isObserveRoute(pathname);
  const metricsActive = isMetricsRoute(pathname);
  const administrationActive = isAdministrationRoute(pathname);
  const billingActive = isBillingRoute(pathname);
  const searchActive = isSearchRoute(pathname);
  const sourceActive = isSourceWorkspaceRoute(pathname);
  const qepActive = isQepWorkspaceRoute(pathname);
  const penActive = isApzpenWorkbenchRoute(pathname);
  const requiredProductKey = projectsActive
    ? "projects"
    : timeActive
      ? "time"
      : supportActive
        ? "support"
        : workflowActive
          ? "workflow"
          : analyticsActive || reportingActive
            ? "analytics"
            : knowledgeActive
              ? "knowledge"
              : documentsActive
                ? "documents"
                : qepActive || testingActive
                  ? "qep"
                  : penActive
                    ? "pentest"
                    : null;
  const productDenied =
    Boolean(requiredProductKey) &&
    !entitlementsQ.isLoading &&
    !(entitlementsQ.data?.productKeys ?? []).includes(requiredProductKey!);
  const myWorkActive =
    pathname === "/workspace/home" || pathname === "/workspace/home/";
  const myWorkQueuesActive =
    pathname === "/workspace/my-work" || pathname.startsWith("/workspace/my-work/");

  const personaKind = entitlementsQ.data?.kind;
  const showOrgAdmin =
    entitlementsQ.data?.canAdministerOrganisation === true ||
    personaKind === "org_admin" ||
    personaKind === "superadmin";
  const showPlatformAdmin =
    personaKind === "platform_admin" || personaKind === "superadmin";
  const currentProductLabel = qepActive
    ? "APZQEP"
    : penActive
      ? "APZPEN"
      : sourceActive
        ? "Source"
        : rail.productivityProducts.find((p) => pathname.startsWith(p.href))?.label;

  const showProductChrome =
    !productDenied && !myWorkActive && Boolean(currentProductLabel);

  const workHref =
    rail.productivityProducts[0]?.href ??
    (entitlementsQ.data?.productKeys?.includes("qep")
      ? "/workspace/qep"
      : entitlementsQ.data?.productKeys?.includes("pentest")
        ? "/workspace/pen"
        : "/workspace/home");
  const workLabel =
    rail.productivityProducts[0]?.label ??
    (entitlementsQ.data?.productKeys?.includes("qep")
      ? "APZQEP"
      : entitlementsQ.data?.productKeys?.includes("pentest")
        ? "APZPEN"
        : "Work");

  const mobileNav = (
    <nav
      className="flex h-14 shrink-0 items-center justify-around border-t border-slate-200 bg-white"
      data-testid="workbench-mobile-nav"
      aria-label="APZHUB"
    >
      <Link
        href="/workspace/home"
        className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 text-[10px] text-slate-600"
      >
        <House className="h-5 w-5" aria-hidden />
        Home
      </Link>
      <Link
        href={workHref}
        className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 text-[10px] text-slate-600"
      >
        <ListTodo className="h-5 w-5" aria-hidden />
        {workLabel}
      </Link>
      {showOrgAdmin ? (
        <Link
          href="/organisation-admin"
          className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 text-[10px] text-slate-600"
        >
          <MoreHorizontal className="h-5 w-5" aria-hidden />
          Organisation
        </Link>
      ) : (
        <Link
          href="/workspace/personalisation"
          className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 text-[10px] text-slate-600"
        >
          <MoreHorizontal className="h-5 w-5" aria-hidden />
          Account
        </Link>
      )}
    </nav>
  );

  return (
    <WorkbenchOperatorRedirect>
      {qepActive ? <QepApplicationLoader /> : null}
      <DesktopShell
        userName={session?.user.name ?? session?.user.email}
        onSignOut={handleSignOut}
        header={
          <WorkbenchHeader
            organisation={<TenantSwitcher />}
            productLabel={currentProductLabel}
            searchPlaceholder="Search APZHUB..."
            timer={<GlobalTimeTimer />}
            userName={session?.user.name ?? session?.user.email}
            onSignOut={handleSignOut}
            onOpenSearch={() => setGlobalSearchOpen(true)}
            notifications={<WorkbenchNotifications enableBadge enablePanel />}
            accountMenu={
              <WorkbenchAccountMenu
                userName={session?.user.name}
                userEmail={session?.user.email}
                showOrgAdmin={showOrgAdmin}
                showPlatformAdmin={showPlatformAdmin}
                onSignOut={handleSignOut}
              />
            }
          />
        }
        activityBarItems={[...rail.primary]}
        onActivityBarSelect={handleRailSelect}
        activityBarFooterItems={[...rail.footer]}
        onActivityBarFooterSelect={handleFooterSelect}
        railVariant="labeled"
        railSections={rail.sections}
        hideContextSidebar
        hideBottomPanel
        hideInspector
        sidebarTitle={rail.sidebarTitle}
        sidebarItems={[...rail.contextSidebarItems]}
        onSidebarSelect={handleSidebarSelect}
        mobileNav={mobileNav}
        enableCommandPalette
        commandPaletteMode={commandPaletteMode}
        enableGlobalSearch
        globalSearchOpen={globalSearchOpen}
        onGlobalSearchOpenChange={setGlobalSearchOpen}
        onGlobalSearchNavigate={(href) => {
          router.push(href);
        }}
        enableGlobalQuickActions
        onGlobalQuickActionsNavigate={(href) => {
          router.push(href);
        }}
        enableNotificationCentreShortcut
        onOpenNotificationCentre={() => {
          router.push("/workspace/notifications/inbox");
        }}
        enableGlobalShortcuts
        enableContextMenu
        enableToolbar={false}
        toolbarRegion="workspace"
        enableNotificationBadge={false}
        enableNotificationPanel={false}
        enableActivityTimeline={false}
        enableActivityTimelinePanel={false}
        activityTimelineRenderKey={activityTimelineRenderKey}
        contextMenuSurface="workspace"
        contextMenuInput={contextMenuInput}
        hideActivityRail={false}
        sidebarTone="default"
        inspectorDefaultCollapsed
        desktopMinWidth={768}
        inspectorContent={null}
        inspectorTitle=""
        inspectorExpandToken={null}
        bottomDefaultCollapsed
      >
        <LandingPageRedirect />
        <RecentTracker />
        {showProductChrome ? (
          <ProductWorkspaceChrome
            title={currentProductLabel ?? "Workspace"}
            items={rail.contextSidebarItems}
            presentation={qepActive ? "qep" : undefined}
            onSelect={handleSidebarSelect}
            tools={
              qepActive ? (
                <>
                  <QepApplicationSelector />
                  <QepEnvironmentSelector />
                  <QepCreateMenu permissions={entitlementsQ.data?.permissions} />
                </>
              ) : null
            }
          >
            <RoutedWorkspace
              productDenied={productDenied}
              operationsSection={operationsSection}
              flag={{
                projects: projectsActive,
                time: timeActive,
                analytics: analyticsActive,
                knowledge: knowledgeActive,
                support: supportActive,
                testing: testingActive,
                reporting: reportingActive,
                documents: documentsActive,
                workflow: workflowActive,
                workflowEngine: workflowEngineActive,
                workflows: workflowsActive,
                notifications: notificationsActive,
                activity: activityActive,
                personalisation: personalisationActive,
                configuration: configurationActive,
                identity: identityActive,
                observe: observeActive,
                metrics: metricsActive,
                administration: administrationActive,
                billing: billingActive,
                search: searchActive,
                source: sourceActive,
                pen: penActive,
                qep: qepActive,
                myWorkQueues: myWorkQueuesActive,
                home: myWorkActive,
              }}
              fallbackTitle={activeView?.title}
              fallbackRoute={activeView?.route ?? pathname}
            />
          </ProductWorkspaceChrome>
        ) : (
          <RoutedWorkspace
            productDenied={productDenied}
            operationsSection={operationsSection}
            flag={{
              projects: projectsActive,
              time: timeActive,
              analytics: analyticsActive,
              knowledge: knowledgeActive,
              support: supportActive,
              testing: testingActive,
              reporting: reportingActive,
              documents: documentsActive,
              workflow: workflowActive,
              workflowEngine: workflowEngineActive,
              workflows: workflowsActive,
              notifications: notificationsActive,
              activity: activityActive,
              personalisation: personalisationActive,
              configuration: configurationActive,
              identity: identityActive,
              observe: observeActive,
              metrics: metricsActive,
              administration: administrationActive,
              billing: billingActive,
              search: searchActive,
              source: sourceActive,
              pen: penActive,
              qep: qepActive,
              myWorkQueues: myWorkQueuesActive,
              home: myWorkActive,
            }}
            fallbackTitle={activeView?.title}
            fallbackRoute={activeView?.route ?? pathname}
          />
        )}
      </DesktopShell>
    </WorkbenchOperatorRedirect>
  );
}
