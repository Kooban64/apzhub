"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import type { OrganisationAdminAccessPayload } from "@/lib/organisation-admin/build-access";
import { ORGANISATION_ADMIN_BASE } from "@/lib/organisation-admin/nav";
import { plainProductRoleLabel } from "@/lib/organisation-admin/plain-role-label";

async function fetchAccess(): Promise<OrganisationAdminAccessPayload> {
  const res = await fetch("/api/v1/organisation-admin/access", { cache: "no-store" });
  const body = (await res.json()) as {
    data?: OrganisationAdminAccessPayload;
    error?: { message?: string };
  };
  if (!res.ok || !body.data) {
    throw new Error(body.error?.message ?? `Access failed (${res.status})`);
  }
  return body.data;
}

export function OrganisationAdminAccessView() {
  const q = useQuery({
    queryKey: ["organisation-admin", "access"],
    queryFn: fetchAccess,
  });

  return (
    <div
      className="mx-auto flex w-full max-w-3xl flex-col gap-6"
      data-testid="organisation-admin-access"
    >
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Product access</h1>
        <p className="mt-1 text-sm text-slate-600">
          Choose a person to see which Products they may use, and the role they have in
          each one.
        </p>
      </header>

      {q.isLoading ? (
        <div
          className="h-24 animate-pulse rounded-lg bg-slate-100"
          role="status"
          aria-label="Loading"
        />
      ) : null}
      {q.isError ? (
        <p className="text-sm text-red-700" role="alert">
          {(q.error as Error).message}
        </p>
      ) : null}

      {q.data && q.data.people.length === 0 ? (
        <p className="text-sm text-slate-600">
          Invite people first, then give them Product access.
        </p>
      ) : null}

      <ul className="divide-y divide-slate-200 border-y border-slate-200">
        {(q.data?.people ?? []).map((person) => {
          const summary = (q.data?.orgProducts ?? [])
            .map((product) => {
              const assigned = person.products.find(
                (row) => row.productKey === product.productKey,
              );
              const enabled = Boolean(assigned?.roleId);
              return enabled
                ? `${product.productLabel} / ${plainProductRoleLabel(product.productLabel, assigned?.roleName ?? "")}`
                : `${product.productLabel} / No access`;
            })
            .slice(0, 4)
            .join(" · ");
          return (
            <li key={person.userId}>
              <Link
                href={`${ORGANISATION_ADMIN_BASE}/people/${encodeURIComponent(person.userId)}`}
                className="flex min-h-12 flex-col gap-1 py-3 hover:text-[#2563EB] sm:flex-row sm:items-baseline sm:justify-between"
                data-testid={`org-admin-access-person-${person.userId}`}
              >
                <span>
                  <span className="block text-sm font-medium">
                    {person.displayName}
                  </span>
                  <span className="block text-xs text-slate-500">{person.email}</span>
                </span>
                <span className="text-xs text-slate-600 sm:max-w-[28rem] sm:text-right">
                  {summary}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
