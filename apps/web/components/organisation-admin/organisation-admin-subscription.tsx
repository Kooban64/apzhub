"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import { orgAdminProductLabel } from "@/lib/organisation-admin/product-labels";

type SubscriptionRow = {
  readonly productKey: string;
  readonly status: string;
};

type HomePayload = {
  readonly tenant?: { readonly name?: string };
  readonly products?: {
    readonly rows?: readonly SubscriptionRow[];
  };
};

async function fetchHome(): Promise<HomePayload> {
  const res = await fetch("/api/v1/organisation-admin/home", { cache: "no-store" });
  const body = (await res.json()) as {
    data?: HomePayload;
    error?: { message?: string };
  };
  if (!res.ok || !body.data) {
    throw new Error(body.error?.message ?? `Subscription failed (${res.status})`);
  }
  return body.data;
}

function statusLabel(status: string): string {
  if (status === "active") return "Active";
  if (status === "trial") return "Trial";
  if (status === "past_due") return "Payment due";
  return status;
}

export function OrganisationAdminSubscriptionView() {
  const q = useQuery({
    queryKey: ["organisation-admin", "home"],
    queryFn: fetchHome,
  });
  const rows = q.data?.products?.rows ?? [];

  return (
    <div
      className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-6 py-8"
      data-testid="organisation-admin-subscription"
    >
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Subscription</h1>
        <p className="mt-1 text-sm text-slate-600">
          Products this organisation currently owns.
        </p>
      </header>

      {q.isLoading ? <p className="text-sm text-slate-500">Loading…</p> : null}
      {q.isError ? (
        <p className="text-sm text-red-700" role="alert">
          {(q.error as Error).message}
        </p>
      ) : null}

      {q.data && rows.length === 0 ? (
        <section data-testid="org-admin-subscription-empty">
          <p className="text-sm text-slate-700">
            This organisation has no active Products yet.
          </p>
          <p className="mt-3">
            <Link
              href="/contact"
              className="text-sm font-medium text-[#2563EB] hover:underline"
            >
              Talk to us
            </Link>
          </p>
        </section>
      ) : null}

      {rows.length > 0 ? (
        <ul className="divide-y divide-slate-200 border-y border-slate-200">
          {rows.map((row) => (
            <li
              key={row.productKey}
              className="flex min-h-12 items-center justify-between py-3 text-sm"
            >
              <span className="font-medium">
                {orgAdminProductLabel(row.productKey)}
              </span>
              <span className="text-slate-500">{statusLabel(row.status)}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {rows.length > 0 ? (
        <p className="text-sm text-slate-600">
          Need to change this?{" "}
          <Link href="/contact" className="font-medium text-[#2563EB] hover:underline">
            Talk to us
          </Link>
        </p>
      ) : null}
    </div>
  );
}
