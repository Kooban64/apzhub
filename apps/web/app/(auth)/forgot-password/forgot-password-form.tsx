"use client";

import { requestPasswordReset } from "@apzhub/auth";
import Link from "next/link";
import { useState } from "react";

const NEUTRAL_RESULT =
  "If an account exists for that email, a reset link has been sent.";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [throttled, setThrottled] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setThrottled(false);
    const result = await requestPasswordReset({
      email,
      redirectTo: "/reset-password",
    });
    setLoading(false);
    const status = (result.error as { status?: number } | undefined)?.status;
    if (status === 429) {
      setThrottled(true);
      setDone(true);
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div data-testid="auth-forgot-result">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--v3-navy)]">
          Check your email.
        </h1>
        <p className="mt-3 text-sm leading-6 text-[var(--v3-slate-dark)]">
          {throttled
            ? "Please wait a moment and try again if you need another link."
            : NEUTRAL_RESULT}
        </p>
        <p className="mt-6">
          <Link href="/login" className="v3-auth-link">
            Back to sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div data-testid="auth-forgot-password">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--v3-navy)]">
        Forgot password.
      </h1>
      <p className="mt-2 text-sm leading-6 text-[var(--v3-slate-dark)]">
        Enter your email. We will send a reset link if an account exists.
      </p>
      <form className="mt-8 flex flex-col gap-5" onSubmit={(e) => void handleSubmit(e)}>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--v3-navy)]">
          Email
          <input
            className="v3-field"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <button
          type="submit"
          className="v3-landing-btn-primary h-11 w-full"
          disabled={loading}
        >
          {loading ? "Sending…" : "Send reset link"}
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
