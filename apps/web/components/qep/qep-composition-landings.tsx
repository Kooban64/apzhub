"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import { QepPageShell } from "@/components/qep/qep-ui";
import { QepTestView } from "@/components/qep/qep-test-view";
import {
  composeQepComposedDestinations,
  type QepCompositionFamily,
  type QepComposedDestination,
} from "@/lib/workbench/compose-qep-sidebars";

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

function DestinationCards({
  destinations,
}: {
  readonly destinations: readonly QepComposedDestination[];
}) {
  if (destinations.length === 0) {
    return (
      <p
        className="rounded-lg border border-dashed border-[var(--color-border)] px-4 py-8 text-center text-sm text-[var(--color-muted-foreground)]"
        data-testid="qep-composition-empty"
      >
        No destinations are available for this workspace.
      </p>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2" data-testid="qep-composition-landing">
      {destinations.map((destination) => (
        <li key={destination.id}>
          <Link
            href={destination.href}
            data-testid={`qep-composition-link-${destination.id}`}
            className="block rounded-lg border border-[var(--color-border)] px-4 py-3 hover:bg-[var(--color-muted)]/40"
          >
            <span className="text-sm font-medium text-[var(--color-foreground)]">
              {destination.label}
            </span>
            <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
              {destination.description}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function QepCompositionLanding({
  family,
  title,
  description,
  breadcrumbs,
}: {
  readonly family: QepCompositionFamily;
  readonly title: string;
  readonly description: string;
  readonly breadcrumbs: readonly string[];
}) {
  const homeQ = useQuery({
    queryKey: ["me", "home-context", "workbench-rail"],
    queryFn: fetchEffectiveProducts,
    staleTime: 30_000,
  });
  const sourceQ = useQuery({
    queryKey: ["source-workspace", "capabilities", "workbench-rail"],
    queryFn: fetchSourceCapabilities,
    staleTime: 30_000,
  });
  const destinations = composeQepComposedDestinations(family, {
    entitled: (homeQ.data?.productKeys ?? []).includes("qep"),
    permissions: homeQ.data?.permissions,
    hasSourceAccess: sourceQ.data?.canRead === true,
  });

  return (
    <QepPageShell title={title} description={description} breadcrumbs={breadcrumbs}>
      {homeQ.isLoading ? (
        <div
          className="h-24 animate-pulse rounded-lg bg-slate-100"
          role="status"
          aria-label="Loading"
        />
      ) : (
        <DestinationCards destinations={destinations} />
      )}
    </QepPageShell>
  );
}

export function QepTestLandingView() {
  return <QepTestView />;
}

export function QepTestExploreView() {
  return (
    <QepCompositionLanding
      family="test-explore"
      title="Explore"
      description="Specialist execution and verification capabilities."
      breadcrumbs={["APZQEP", "Test", "Explore"]}
    />
  );
}

export function QepTestExecutionsLandingView() {
  return (
    <QepCompositionLanding
      family="test-executions"
      title="Executions"
      description="Recorded runs and execution plans."
      breadcrumbs={["APZQEP", "Test", "Executions"]}
    />
  );
}

export { QepReleaseView as QepReleaseLandingView } from "./qep-release-view";

export function QepReleaseChangesView() {
  return (
    <QepCompositionLanding
      family="release-changes"
      title="Changes"
      description="Change-quality capabilities for this release."
      breadcrumbs={["APZQEP", "Release", "Changes"]}
    />
  );
}
