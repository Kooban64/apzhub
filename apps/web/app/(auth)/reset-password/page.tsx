"use client";

import { resetPassword } from "@apzhub/auth";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";

function requirement(label: string, ok: boolean) {
  return (
    <li className={ok ? "text-[#15803d]" : "text-[var(--v3-slate)]"}>
      {ok ? "✓" : "○"} {label}
    </li>
  );
}

function classifyResetError(
  raw: string | null,
): "expired" | "invalid" | "used" | "generic" {
  const value = (raw ?? "").toUpperCase();
  if (value.includes("EXPIRED") || value.includes("TOKEN_EXPIRED")) return "expired";
  if (value.includes("USED") || value.includes("ALREADY")) return "used";
  if (value.includes("INVALID") || value.includes("TOKEN")) return "invalid";
  return "generic";
}

function ResetUnavailable({
  kind,
}: {
  readonly kind: "missing" | "expired" | "invalid" | "used";
}) {
  const copy = {
    missing: "This reset link is missing or incomplete.",
    expired: "This reset link has expired.",
    invalid: "This reset link is not valid.",
    used: "This reset link has already been used.",
  }[kind];

  return (
    <div data-testid={`auth-reset-${kind}`}>
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--v3-navy)]">
        Reset unavailable.
      </h1>
      <p className="mt-3 text-sm leading-6 text-[var(--v3-slate-dark)]">{copy}</p>
      <p className="mt-2 text-sm text-[var(--v3-slate-dark)]">
        Request a new link to continue.
      </p>
      <div className="mt-8 flex flex-col gap-3">
        <Link href="/forgot-password" className="v3-landing-btn-primary h-11">
          Request a new link
        </Link>
        <Link href="/login" className="v3-auth-link text-center">
          Back to sign in
        </Link>
      </div>
    </div>
  );
}

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") ?? "";
  const queryError = searchParams.get("error");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const queryKind = queryError ? classifyResetError(queryError) : null;

  const checks = useMemo(
    () => ({
      length: password.length >= 8,
      letter: /[a-zA-Z]/.test(password),
      number: /\d/.test(password),
      match: password.length > 0 && password === confirm,
    }),
    [password, confirm],
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!token) return;
    if (!checks.length || !checks.letter || !checks.number || !checks.match) {
      setError("Password does not meet the requirements.");
      return;
    }
    setLoading(true);
    setError(null);
    const result = await resetPassword({ newPassword: password, token });
    setLoading(false);
    if (result.error) {
      const kind = classifyResetError(result.error.code ?? result.error.message ?? "");
      setError(
        kind === "expired"
          ? "This reset link has expired."
          : kind === "used"
            ? "This reset link has already been used."
            : "This reset link is not valid.",
      );
      return;
    }
    setDone(true);
    router.push("/login");
  }

  if (queryKind && queryKind !== "generic") {
    return <ResetUnavailable kind={queryKind} />;
  }
  if (!token) {
    return <ResetUnavailable kind="missing" />;
  }
  if (done) {
    return (
      <div data-testid="auth-reset-success">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--v3-navy)]">
          Password updated.
        </h1>
        <p className="mt-3 text-sm leading-6 text-[var(--v3-slate-dark)]">
          Sign in with your new password.
        </p>
        <p className="mt-6">
          <Link href="/login" className="v3-landing-btn-primary h-11">
            Sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div data-testid="auth-reset-password">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--v3-navy)]">
        Reset password.
      </h1>
      <p className="mt-2 text-sm leading-6 text-[var(--v3-slate-dark)]">
        Choose a new password for your APZHUB account.
      </p>
      <form className="mt-8 flex flex-col gap-5" onSubmit={(e) => void handleSubmit(e)}>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--v3-navy)]">
          New password
          <input
            className="v3-field"
            name="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--v3-navy)]">
          Confirm password
          <input
            className="v3-field"
            name="confirm"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
        </label>
        <ul className="space-y-1 text-xs" aria-live="polite">
          {requirement("At least 8 characters", checks.length)}
          {requirement("Contains a letter", checks.letter)}
          {requirement("Contains a number", checks.number)}
          {requirement("Passwords match", checks.match)}
        </ul>
        {error ? (
          <p className="text-sm text-[#b91c1c]" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          className="v3-landing-btn-primary h-11 w-full"
          disabled={loading}
        >
          {loading ? "Saving…" : "Reset password"}
        </button>
      </form>
      <p className="mt-6">
        <Link href="/login" className="v3-auth-link">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[var(--v3-slate)]">Loading…</p>}>
      <ResetPasswordInner />
    </Suspense>
  );
}
