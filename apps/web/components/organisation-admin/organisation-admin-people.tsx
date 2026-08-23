"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { PlatformAdminTenantUsersPayload } from "@/lib/platform-admin/build-tenant-users";

async function fetchPeople(): Promise<PlatformAdminTenantUsersPayload> {
  const res = await fetch("/api/v1/organisation-admin/people", { cache: "no-store" });
  const body = (await res.json()) as {
    data?: PlatformAdminTenantUsersPayload;
    error?: { message?: string };
  };
  if (!res.ok || !body.data) {
    throw new Error(body.error?.message ?? `People failed (${res.status})`);
  }
  return body.data;
}

export function OrganisationAdminPeopleView() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["organisation-admin", "people"],
    queryFn: fetchPeople,
  });
  const [search, setSearch] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);

  const invite = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/v1/organisation-admin/people", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const body = (await res.json()) as {
        data?: { inviteUrl?: string | null };
        error?: { message?: string };
      };
      if (!res.ok) throw new Error(body.error?.message ?? "Invite failed");
      return body.data;
    },
    onSuccess: async (data) => {
      setInviteUrl(data?.inviteUrl ?? null);
      setEmail("");
      await qc.invalidateQueries({ queryKey: ["organisation-admin"] });
    },
  });

  const filtered = useMemo(() => {
    if (!q.data) return [];
    const qLower = search.trim().toLowerCase();
    return q.data.users.filter((row) => {
      if (!qLower) return true;
      const hay = `${row.displayName} ${row.email} ${row.userId}`.toLowerCase();
      return hay.includes(qLower);
    });
  }, [q.data, search]);

  return (
    <div
      className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-8"
      data-testid="organisation-admin-people"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">People</h1>
          <p className="mt-1 text-sm text-slate-600">
            {q.data?.tenant.name ?? "Organisation"}
          </p>
        </div>
        <button
          type="button"
          className="min-h-11 rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white"
          data-testid="org-admin-add-person"
          onClick={() => setInviteOpen((v) => !v)}
        >
          Invite
        </button>
      </div>

      {inviteOpen ? (
        <form
          className="flex flex-col gap-3 border-y border-slate-200 py-4"
          data-testid="org-admin-invite-form"
          onSubmit={(e) => {
            e.preventDefault();
            invite.mutate();
          }}
        >
          <label className="text-sm">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm"
              data-testid="org-admin-invite-email"
            />
          </label>
          <button
            type="submit"
            disabled={invite.isPending}
            className="self-start min-h-11 rounded bg-[#2563EB] px-4 text-sm font-medium text-white disabled:opacity-60"
          >
            Send invitation
          </button>
          {invite.error ? (
            <p className="text-sm text-red-700">{(invite.error as Error).message}</p>
          ) : null}
          {inviteUrl ? (
            <p className="text-sm text-slate-600" data-testid="org-admin-invite-url">
              Invitation created. Share this link:{" "}
              <span className="break-all text-slate-950">{inviteUrl}</span>
            </p>
          ) : null}
        </form>
      ) : null}

      <label className="text-sm text-slate-600">
        Search
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Name or email"
          className="mt-1 block w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm"
          data-testid="org-admin-people-search"
        />
      </label>

      {q.isLoading ? <p className="text-sm text-slate-500">Loading…</p> : null}
      {q.isError ? (
        <p className="text-sm text-red-700" role="alert">
          {(q.error as Error).message}
        </p>
      ) : null}

      {q.data && filtered.length === 0 ? (
        <p className="text-sm text-slate-600" data-testid="org-admin-people-empty">
          No people match.
        </p>
      ) : null}

      <ul
        className="divide-y divide-slate-200 border-y border-slate-200"
        data-testid="org-admin-people-table"
      >
        {filtered.map((row) => (
          <li key={row.userId} data-testid={`org-admin-person-${row.userId}`}>
            <Link
              href={row.href}
              className="flex min-h-12 items-center justify-between py-3 hover:text-[#2563EB]"
              data-testid={`org-admin-person-link-${row.userId}`}
            >
              <span>
                <span className="block text-sm font-medium">{row.displayName}</span>
                <span className="block text-xs text-slate-500">{row.email}</span>
              </span>
              <span className="text-xs text-slate-500">{row.status}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
