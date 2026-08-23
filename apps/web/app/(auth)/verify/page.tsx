"use client";

import {
  sanitizeAuthCallbackUrl,
  sendVerificationEmail,
  useSession,
} from "@apzhub/auth";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function classifyVerifyError(raw: string | null): "expired" | "invalid" | null {
  const value = (raw ?? "").toUpperCase();
  if (!value) return null;
  if (value.includes("EXPIRED")) return "expired";
  if (value.includes("INVALID") || value.includes("TOKEN")) return "invalid";
  return "invalid";
}

function VerifyInner() {
  const searchParams = useSearchParams();
  const session = useSession();
  const next = sanitizeAuthCallbackUrl(
    searchParams.get("next") ?? searchParams.get("callbackUrl"),
  );
  const emailFromQuery = searchParams.get("email")?.trim() ?? "";
  const sessionEmail = session.data?.user?.email ?? "";
  const email = emailFromQuery || sessionEmail;
  const status = searchParams.get("status");
  const errorKind = classifyVerifyError(searchParams.get("error"));
  const [resendState, setResendState] = useState<
    "idle" | "sending" | "sent" | "failed"
  >("idle");
  const [resendDetail, setResendDetail] = useState<string | null>(null);

  async function resend() {
    if (!email) {
      setResendState("failed");
      setResendDetail(
        "Enter the email you used to create the account, then try again.",
      );
      return;
    }
    setResendState("sending");
    setResendDetail(null);
    const result = await sendVerificationEmail({
      email,
      callbackURL: `/verify?status=verified&next=${encodeURIComponent(next)}`,
    });
    if (result.error) {
      setResendState("failed");
      setResendDetail(
        "We could not send a verification email just now. Try again shortly.",
      );
      return;
    }
    setResendState("sent");
    setResendDetail("If that address can be verified, a new link is on its way.");
  }

  if (status === "verified") {
    return (
      <div data-testid="auth-verify-success">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--v3-navy)]">
          Email verified.
        </h1>
        <p className="mt-3 text-sm leading-6 text-[var(--v3-slate-dark)]">
          You can continue.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <Link
            href={next}
            className="v3-landing-btn-primary h-11"
            data-testid="verify-continue"
          >
            Continue
          </Link>
          <Link href="/login" className="v3-auth-link text-center">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  if (errorKind) {
    return (
      <div data-testid={`auth-verify-${errorKind}`}>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--v3-navy)]">
          Verification unavailable.
        </h1>
        <p className="mt-3 text-sm leading-6 text-[var(--v3-slate-dark)]">
          {errorKind === "expired"
            ? "This verification link has expired."
            : "This verification link is not valid."}
        </p>
        <p className="mt-2 text-sm text-[var(--v3-slate-dark)]">
          Request a new link from the address used to create the account.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <button
            type="button"
            className="v3-landing-btn-primary h-11 w-full"
            onClick={() => void resend()}
            disabled={resendState === "sending"}
            data-testid="verify-resend"
          >
            {resendState === "sending" ? "Sending…" : "Resend verification email"}
          </button>
          {resendDetail ? (
            <p className="text-sm text-[var(--v3-slate-dark)]" role="status">
              {resendDetail}
            </p>
          ) : null}
          <Link href="/login" className="v3-auth-link text-center">
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div data-testid="auth-verify">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--v3-navy)]">
        Verify your email.
      </h1>
      <p className="mt-3 text-sm leading-6 text-[var(--v3-slate-dark)]">
        Email verification is required. Open the link we sent you. This page cannot mark
        your address as verified by itself.
      </p>
      {email ? (
        <p className="mt-3 text-sm text-[var(--v3-slate-dark)]">
          We sent the link to{" "}
          <span className="font-medium text-[var(--v3-navy)]">{email}</span>.
        </p>
      ) : null}
      <div className="mt-8 flex flex-col gap-3">
        <button
          type="button"
          className="v3-landing-btn-primary h-11 w-full"
          onClick={() => void resend()}
          disabled={resendState === "sending"}
          data-testid="verify-resend"
        >
          {resendState === "sending" ? "Sending…" : "Resend verification email"}
        </button>
        {resendState === "sent" ? (
          <p className="text-sm text-[var(--v3-slate-dark)]" role="status">
            {resendDetail}
          </p>
        ) : null}
        {resendState === "failed" ? (
          <p className="text-sm text-[#b91c1c]" role="alert">
            {resendDetail}
          </p>
        ) : null}
        <Link href="/login" className="v3-auth-link text-center">
          Back to sign in
        </Link>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[var(--v3-slate)]">Loading…</p>}>
      <VerifyInner />
    </Suspense>
  );
}
