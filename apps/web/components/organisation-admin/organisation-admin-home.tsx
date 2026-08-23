"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import type { OrganisationAdminHomePayload } from "@/lib/organisation-admin/build-home";

async function fetchHome(): Promise<OrganisationAdminHomePayload> {
  const res = await fetch("/api/v1/organisation-admin/home", { cache: "no-store" });
  const body = (await res.json()) as {
    data?: OrganisationAdminHomePayload;
    error?: { message?: string };
  };
  if (!res.ok || !body.data) {
    throw new Error(body.error?.message ?? `Home failed (${res.status})`);
  }
  return body.data;
}

export function OrganisationAdminHomeView() {
  const q = useQuery({
    queryKey: ["organisation-admin", "home"],
    queryFn: fetchHome,
  });

  return (
    <div
      className="mx-auto flex w-full max-w-2xl flex-col gap-8"
      data-testid="organisation-admin-home"
    >
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
          {q.data?.tenant.name ?? "Organisation"}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          People, Product access, and subscription for this organisation.
        </p>
      </header>

      {q.isLoading ? (
        <div
          className="h-16 animate-pulse rounded-lg bg-slate-100"
          role="status"
          aria-label="Loading"
        />
      ) : null}
      {q.isError ? (
        <p className="text-sm text-red-700" role="alert">
          {(q.error as Error).message}
        </p>
      ) : null}

      <dl
        className="text-sm text-slate-700"
        data-testid="organisation-admin-overview-details"
      >
        <div className="flex justify-between border-b border-slate-200 py-3">
          <dt>Status</dt>
          <dd>{q.data?.tenant.status ?? "—"}</dd>
        </div>
      </dl>
      <ul className="divide-y divide-slate-200 border-y border-slate-200">
        <li>
          <Link
            href="/organisation-admin/people"
            className="flex min-h-12 items-center justify-between py-3 text-sm hover:text-[#2563EB]"
          >
            <span className="font-medium">People</span>
            <span className="text-slate-500">
              {q.data?.organisation.people.value ?? "—"}
            </span>
          </Link>
        </li>
        <li>
          <Link
            href="/organisation-admin/access"
            className="flex min-h-12 items-center justify-between py-3 text-sm hover:text-[#2563EB]"
          >
            <span className="font-medium">Product access</span>
            <span className="text-slate-400">→</span>
          </Link>
        </li>
        <li>
          <Link
            href="/organisation-admin/subscription"
            className="flex min-h-12 items-center justify-between py-3 text-sm hover:text-[#2563EB]"
          >
            <span className="font-medium">Subscription</span>
            <span className="text-slate-500">
              {q.data?.products.rows.length
                ? `${q.data.products.rows.length} product${q.data.products.rows.length === 1 ? "" : "s"}`
                : "None"}
            </span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
