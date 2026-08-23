"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ORGANISATION_ADMIN_BASE } from "@/lib/organisation-admin/nav";
import type { OrganisationAdminAccessPayload } from "@/lib/organisation-admin/build-access";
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

export function OrganisationAdminPersonView({ userId }: { readonly userId: string }) {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["organisation-admin", "access"],
    queryFn: fetchAccess,
  });
  const person = q.data?.people.find((p) => p.userId === userId);
  const [draft, setDraft] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!person) return;
    const next: Record<string, string> = {};
    for (const product of person.products) {
      next[product.productKey] = product.roleId ?? "";
    }
    setDraft(next);
  }, [person]);

  const save = useMutation({
    mutationFn: async () => {
      const assignments = Object.entries(draft).map(([productKey, roleId]) => ({
        productKey,
        roleId: roleId || null,
      }));
      const res = await fetch(
        `/api/v1/organisation-admin/people/${encodeURIComponent(userId)}`,
        {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ assignments }),
        },
      );
      const body = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) throw new Error(body.error?.message ?? "Save failed");
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["organisation-admin"] });
    },
  });

  if (q.isLoading) {
    return (
      <div
        className="h-24 animate-pulse rounded-lg bg-slate-100"
        role="status"
        aria-label="Loading"
      />
    );
  }
  if (!person) {
    return (
      <p className="text-sm text-slate-600">This person is not in the organisation.</p>
    );
  }

  return (
    <div
      className="mx-auto flex w-full max-w-2xl flex-col gap-6"
      data-testid="organisation-admin-person-access"
    >
      <div className="sr-only" data-testid="organisation-admin-person" />
      <p>
        <Link
          href={`${ORGANISATION_ADMIN_BASE}/access`}
          className="text-sm text-[#2563EB] hover:underline"
        >
          Product access
        </Link>
      </p>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{person.displayName}</h1>
        <p className="mt-1 text-sm text-slate-600">{person.email}</p>
      </header>

      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
      >
        {(q.data?.orgProducts ?? []).map((product) => {
          const enabled = Boolean(draft[product.productKey]);
          return (
            <div
              key={product.productKey}
              className="rounded-xl border border-[#E2E8F0] bg-white p-4"
              data-testid={`org-admin-product-card-${product.productKey}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[15px] font-semibold text-slate-950">
                  {product.productLabel}
                </p>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => {
                      const on = e.target.checked;
                      setDraft((current) => ({
                        ...current,
                        [product.productKey]: on
                          ? current[product.productKey] ||
                            product.roles[0]?.roleId ||
                            ""
                          : "",
                      }));
                    }}
                    data-testid={`org-admin-enabled-${product.productKey}`}
                  />
                  {enabled ? "Enabled" : "Disabled"}
                </label>
              </div>
              {enabled ? (
                <label className="mt-3 block text-sm text-slate-700">
                  Role
                  <select
                    className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    value={draft[product.productKey] ?? ""}
                    onChange={(e) =>
                      setDraft((current) => ({
                        ...current,
                        [product.productKey]: e.target.value,
                      }))
                    }
                    data-testid={`org-admin-role-${product.productKey}`}
                  >
                    {product.roles.map((role) => (
                      <option key={role.roleId} value={role.roleId}>
                        {plainProductRoleLabel(product.productLabel, role.roleName)}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <p className="mt-3 text-sm text-slate-500">No access</p>
              )}
            </div>
          );
        })}
        <button
          type="submit"
          disabled={save.isPending}
          className="self-start min-h-11 rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white disabled:opacity-60"
          data-testid="org-admin-save-access"
        >
          Save access
        </button>
        {save.isSuccess ? (
          <p className="text-sm text-slate-600">Access updated.</p>
        ) : null}
        {save.error ? (
          <p className="text-sm text-red-700">{(save.error as Error).message}</p>
        ) : null}
      </form>
    </div>
  );
}
