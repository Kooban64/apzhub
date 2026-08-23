"use client";

import {
  isInviteCallbackPath,
  sanitizeAuthCallbackUrl,
  signUp,
  verificationPagePath,
} from "@apzhub/auth";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import {
  commerceCartFromSearchParams,
  onboardingOrganisationPath,
  type CommerceCart,
} from "@/lib/commercial/commerce-cart";

function RegisterFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeAuthCallbackUrl(searchParams.get("callbackUrl"));
  const inviteFlow = isInviteCallbackPath(callbackUrl);
  const cart: CommerceCart | null = commerceCartFromSearchParams(searchParams);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!agree) {
      setError("Please agree to the Terms and Privacy Policy.");
      return;
    }
    setLoading(true);
    setError(null);
    const name = `${firstName.trim()} ${lastName.trim()}`.trim();
    const next = cart ? onboardingOrganisationPath(cart) : callbackUrl;
    const result = await signUp.email({
      name,
      email,
      password,
      callbackURL: verificationPagePath(next, "verified"),
    });
    setLoading(false);
    if (result.error) {
      const raw =
        `${result.error.code ?? ""} ${result.error.message ?? ""}`.toLowerCase();
      if (inviteFlow && /already|exist|unique/.test(raw)) {
        setError("An account with this email already exists. Sign in to continue.");
      } else {
        setError("We could not create your account.");
      }
      return;
    }
    router.push(verificationPagePath(next));
    router.refresh();
  }

  const signInHref = `/login?callbackUrl=${encodeURIComponent(
    cart ? onboardingOrganisationPath(cart) : callbackUrl,
  )}`;

  return (
    <div data-testid="register-form">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--v3-navy)]">
        {inviteFlow ? "Create your account." : "Create an account."}
      </h1>
      <p className="mt-2 text-sm leading-6 text-[var(--v3-slate-dark)]">
        {inviteFlow
          ? "Use the invited email. After verification you will return to the invitation."
          : "You will need to verify this email before continuing."}
      </p>
      <form className="mt-8 flex flex-col gap-5" onSubmit={(e) => void handleSubmit(e)}>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--v3-navy)]">
          Work email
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
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--v3-navy)]">
          First name
          <input
            className="v3-field"
            name="firstName"
            autoComplete="given-name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--v3-navy)]">
          Last name
          <input
            className="v3-field"
            name="lastName"
            autoComplete="family-name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--v3-navy)]">
          Password
          <input
            className="v3-field"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
        </label>
        <label className="flex items-start gap-2 text-sm text-[var(--v3-slate-dark)]">
          <input
            type="checkbox"
            className="mt-1"
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
            data-testid="register-agree"
          />
          <span>
            I agree to the{" "}
            <Link href="/legal/terms" className="underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/legal/privacy" className="underline">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        {error ? (
          <p className="text-sm text-[#b91c1c]" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          className="v3-landing-btn-primary h-11 w-full"
          disabled={loading || !agree}
          data-testid="register-submit"
        >
          {loading ? "Creating…" : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-sm text-[var(--v3-slate-dark)]">
        Already have an account?{" "}
        <Link href={signInHref} className="v3-auth-link">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export function RegisterForm() {
  return (
    <Suspense fallback={<p className="text-sm text-[var(--v3-slate)]">Loading…</p>}>
      <RegisterFormInner />
    </Suspense>
  );
}
