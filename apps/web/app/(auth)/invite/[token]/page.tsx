"use client";

import { sanitizeAuthCallbackUrl } from "@apzhub/auth";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type InvitePreview = {
  email: string;
  organisationName?: string;
  status?: string;
};

const INVALID_COPY =
  "This invitation is not valid or has expired. If you were expecting access, ask the person who invited you to send a new one.";

export default function InviteAcceptPage() {
  const params = useParams<{ token: string }>();
  const token = params.token;
  const router = useRouter();
  const [invite, setInvite] = useState<InvitePreview | null>(null);
  const [invalid, setInvalid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loginHref = `/login?callbackUrl=${encodeURIComponent(`/invite/${token}`)}`;
  const registerHref = `/register?callbackUrl=${encodeURIComponent(`/invite/${token}`)}`;

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(
          `/api/v1/commerce/invites/${encodeURIComponent(token)}`,
        );
        const body = (await res.json()) as {
          data?: InvitePreview;
        };
        if (!res.ok || !body.data?.email) {
          if (!cancelled) setInvalid(true);
          return;
        }
        if (!cancelled) setInvite(body.data);
      } catch {
        if (!cancelled) setInvalid(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function accept() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/commerce/invites/${encodeURIComponent(token)}`, {
        method: "POST",
      });
      const body = (await res.json()) as {
        data?: { nextPath?: string };
        error?: { message?: string; code?: string };
      };
      if (res.status === 401) {
        router.push(loginHref);
        return;
      }
      if (res.status === 403) {
        setError(
          "This invitation is for a different account. Sign in with the invited email.",
        );
        return;
      }
      if (!res.ok) {
        setInvalid(true);
        return;
      }
      router.push(sanitizeAuthCallbackUrl(body.data?.nextPath));
    } catch {
      setError("We could not accept this invitation just now.");
    } finally {
      setLoading(false);
    }
  }

  if (invalid) {
    return (
      <div data-testid="invite-invalid">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--v3-navy)]">
          Invitation unavailable.
        </h1>
        <p className="mt-3 text-sm leading-6 text-[var(--v3-slate-dark)]">
          {INVALID_COPY}
        </p>
        <p className="mt-8">
          <Link href="/login" className="v3-auth-link">
            Sign in
          </Link>
        </p>
      </div>
    );
  }

  if (!invite) {
    return (
      <div data-testid="invite-accept">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--v3-navy)]">
          Invitation.
        </h1>
        <p className="mt-3 text-sm text-[var(--v3-slate-dark)]">Loading invitation…</p>
      </div>
    );
  }

  const orgLabel = invite.organisationName
    ? invite.organisationName
    : "an organisation on APZHUB";

  return (
    <div data-testid="invite-accept">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--v3-navy)]">
        You&apos;re invited.
      </h1>
      <p className="mt-3 text-sm leading-6 text-[var(--v3-slate-dark)]">
        <span className="font-medium text-[var(--v3-navy)]">{orgLabel}</span> invited{" "}
        <span className="font-medium text-[var(--v3-navy)]">{invite.email}</span>.
      </p>
      <p className="mt-3 text-sm leading-6 text-[var(--v3-slate-dark)]">
        Sign in with that email if you already have an APZHUB account. If you do not,
        create one using the invited address, then accept.
      </p>
      {error ? (
        <p className="mt-4 text-sm text-[#b91c1c]" role="alert">
          {error}
        </p>
      ) : null}
      <div className="mt-8 flex flex-col gap-3">
        <button
          type="button"
          className="v3-landing-btn-primary h-11 w-full"
          disabled={loading}
          onClick={() => void accept()}
          data-testid="invite-accept-submit"
        >
          {loading ? "Joining…" : "Accept invitation"}
        </button>
        <Link
          href={loginHref}
          className="v3-landing-btn-secondary h-11"
          data-testid="invite-sign-in"
        >
          Sign in
        </Link>
        <Link
          href={registerHref}
          className="v3-auth-link text-center"
          data-testid="invite-create-account"
        >
          Create account with this email
        </Link>
      </div>
    </div>
  );
}
