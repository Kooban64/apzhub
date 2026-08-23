"use client";

import Link from "next/link";
import { useSession } from "@apzhub/auth";
import { useQuery } from "@tanstack/react-query";
import {
  BadgeCheck,
  BookOpen,
  ChartColumn,
  Clock,
  FileText,
  FolderKanban,
  GitBranch,
  LifeBuoy,
  Shield,
  type LucideIcon,
} from "lucide-react";

import { PRODUCTIVITY_PRODUCTS } from "@/lib/workbench/compose-workbench-rail";
import { fetchMyWorkComposition } from "@/lib/my-work/my-work-api";
import { myWorkQueryKeys } from "@/lib/my-work/query-keys";
import { fetchRecent } from "@/lib/personalisation/api";
import { orderHubLaunchers } from "@/lib/hub/order-hub-launchers";

type HomeContext = {
  readonly name?: string;
  readonly organisationName?: string | null;
  readonly tenantId?: string | null;
  readonly canAdministerOrganisation?: boolean;
  readonly entitlements?: {
    readonly orgProductKeys?: readonly string[];
    readonly productKeys?: readonly string[];
  } | null;
};

const PRODUCT_COPY: Record<
  string,
  { readonly description: string; readonly icon: LucideIcon }
> = {
  projects: { description: "Plan and manage work.", icon: FolderKanban },
  time: { description: "Record and review time.", icon: Clock },
  support: { description: "Help customers and resolve requests.", icon: LifeBuoy },
  workflow: { description: "Run repeatable processes.", icon: GitBranch },
  knowledge: { description: "Find and share knowledge.", icon: BookOpen },
  analytics: { description: "Understand delivery.", icon: ChartColumn },
  documents: { description: "Work with documents.", icon: FileText },
  qep: { description: "Assure quality.", icon: BadgeCheck },
  pentest: { description: "Strengthen security.", icon: Shield },
};

const PILLAR_LAUNCHERS = [
  {
    key: "qep",
    label: "APZQEP",
    href: "/workspace/qep",
    description: "Assure quality.",
  },
  {
    key: "pentest",
    label: "APZPEN",
    href: "/workspace/pen",
    description: "Strengthen security.",
  },
] as const;

async function fetchHomeContext(): Promise<HomeContext> {
  const res = await fetch("/api/v1/me/home-context", { cache: "no-store" });
  const body = (await res.json()) as { data?: HomeContext };
  if (!res.ok) return {};
  return body.data ?? {};
}

function launcherForKey(key: string): {
  readonly key: string;
  readonly label: string;
  readonly href: string;
  readonly description: string;
  readonly icon: LucideIcon;
} | null {
  const copy = PRODUCT_COPY[key] ?? {
    description: "Open this Product.",
    icon: FolderKanban,
  };
  const product = PRODUCTIVITY_PRODUCTS.find((item) => item.key === key);
  if (product) {
    return {
      key: product.key,
      label: product.label,
      href: product.href,
      description: copy.description,
      icon: copy.icon,
    };
  }
  const pillar = PILLAR_LAUNCHERS.find((item) => item.key === key);
  if (!pillar) return null;
  return { ...pillar, icon: copy.icon };
}

function greeting(now: Date, name?: string): string {
  const hour = now.getHours();
  const part =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const first = name?.trim().split(/\s+/)[0];
  return first ? `${part}, ${first}` : part;
}

/**
 * APZHUB Home — orientation, not analytics.
 * Where am I, what can I use, what needs me, where do I continue.
 */
export function ApzhubHubHome() {
  const { data: session } = useSession();
  const contextQuery = useQuery({
    queryKey: ["me", "home-context"],
    queryFn: fetchHomeContext,
  });
  const myWork = useQuery({
    queryKey: myWorkQueryKeys.composition(),
    queryFn: ({ signal }) => fetchMyWorkComposition({ signal }),
    retry: false,
  });
  const recentQ = useQuery({
    queryKey: ["personalisation", "recent", "hub-home"],
    queryFn: fetchRecent,
    retry: false,
  });

  const organisationName =
    contextQuery.data?.organisationName?.trim() || "your organisation";
  const orgKeys = contextQuery.data?.entitlements?.orgProductKeys ?? [];
  const productKeys = contextQuery.data?.entitlements?.productKeys ?? [];
  const launchers = productKeys
    .map((key) => launcherForKey(key))
    .filter((item): item is NonNullable<typeof item> => item !== null);
  const recentPaths =
    recentQ.data?.map((item) => item.itemKey).filter((key) => key.startsWith("/")) ??
    null;
  const ordered = orderHubLaunchers({
    entitled: launchers,
    recentPaths: recentQ.isSuccess ? recentPaths : null,
  });

  const attention = (myWork.data?.queues.needsMyAttention ?? []).slice(0, 5);
  const isOrgAdmin = contextQuery.data?.canAdministerOrganisation === true;
  const noOrgProducts = orgKeys.length === 0;
  const noUserAccess = productKeys.length === 0;
  const displayName = contextQuery.data?.name ?? session?.user?.name;

  return (
    <div
      className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-10 lg:px-8"
      data-testid="apzhub-hub-home"
      data-workbench-home="true"
    >
      <header>
        <h1
          className="text-[28px] font-semibold tracking-tight text-slate-950"
          data-testid="workbench-home-greeting"
        >
          {greeting(new Date(), displayName ?? undefined)}
        </h1>
        <p className="mt-2 text-sm text-slate-600">{organisationName}</p>
        <p className="mt-3 text-base text-slate-700">What would you like to work on?</p>
      </header>

      {contextQuery.isLoading ? (
        <div
          className="h-32 animate-pulse rounded-xl bg-slate-100"
          role="status"
          aria-label="Loading"
        />
      ) : noOrgProducts ? (
        <section data-testid="hub-empty-org-products">
          <h2 className="text-lg font-semibold text-slate-950">No Products yet</h2>
          <p className="mt-2 text-sm text-slate-600">
            This organisation does not have active Products.
          </p>
          {isOrgAdmin ? (
            <p className="mt-4">
              <Link
                href="/organisation-admin/subscription"
                className="inline-flex min-h-11 items-center rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white"
              >
                Review subscription
              </Link>
            </p>
          ) : (
            <p className="mt-3 text-sm text-slate-600">
              Ask your Organisation Admin to choose Products for this organisation.
            </p>
          )}
        </section>
      ) : noUserAccess ? (
        <section data-testid="hub-empty-user-access">
          <h2 className="text-lg font-semibold text-slate-950">No Product access</h2>
          <p className="mt-2 text-sm text-slate-600">
            You do not have access to any Products in this organisation. Contact your
            Organisation Admin if you need access.
          </p>
        </section>
      ) : (
        <section data-testid="hub-product-launcher">
          <h2 className="text-lg font-semibold text-slate-950">Your Products</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {ordered.featured.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.key}>
                  <div className="flex h-full flex-col rounded-xl border border-[#E2E8F0] bg-white p-5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                      <Icon className="h-4 w-4" aria-hidden strokeWidth={1.75} />
                    </div>
                    <p className="mt-4 text-[15px] font-semibold text-slate-950">
                      {item.label}
                    </p>
                    <p className="mt-1 flex-1 text-sm text-slate-600">
                      {item.description}
                    </p>
                    <Link
                      href={item.href}
                      className="mt-5 inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-950 hover:border-slate-400"
                      data-testid={`hub-launch-${item.key}`}
                    >
                      Open
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
          {ordered.rest.length > 0 ? (
            <div className="mt-8" data-testid="hub-all-products">
              <h3 className="text-sm font-semibold text-slate-950">All products</h3>
              <ul className="mt-2 divide-y divide-slate-200 border-y border-[#E2E8F0]">
                {ordered.rest.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      className="flex min-h-11 items-center justify-between py-2 text-sm hover:text-[#2563EB]"
                      data-testid={`hub-launch-${item.key}`}
                    >
                      <span className="font-medium text-slate-950">{item.label}</span>
                      <span className="text-slate-500">{item.description}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      )}

      <section data-testid="hub-attention">
        <h2 className="text-lg font-semibold text-slate-950">Needs your attention</h2>
        {myWork.isLoading ? (
          <div
            className="mt-3 h-10 animate-pulse rounded-md bg-slate-100"
            role="status"
            aria-label="Loading"
          />
        ) : attention.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600" data-testid="hub-attention-empty">
            Nothing needs your attention right now.
          </p>
        ) : (
          <ul
            className="mt-4 divide-y divide-slate-200 border-y border-[#E2E8F0]"
            data-testid="hub-attention-list"
          >
            {attention.map((card) => (
              <li key={card.id}>
                <Link
                  href={card.href}
                  className="flex min-h-12 items-center justify-between py-3 text-sm hover:text-[#2563EB]"
                >
                  <span>
                    <span className="font-medium text-slate-950">{card.title}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      {card.productLabel}
                    </span>
                  </span>
                  <span className="text-slate-400" aria-hidden>
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {isOrgAdmin ? (
        <section
          className="flex flex-col gap-3 border-t border-[#E2E8F0] pt-8 sm:flex-row sm:items-center sm:justify-between"
          data-testid="hub-org-admin"
        >
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Organisation</h2>
            <p className="mt-1 text-sm text-slate-600">
              People, access, and subscription for {organisationName}.
            </p>
          </div>
          <Link
            href="/organisation-admin"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white"
          >
            Organisation Admin
          </Link>
        </section>
      ) : null}
    </div>
  );
}
