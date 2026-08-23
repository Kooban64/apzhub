"use client";

import { signUp, verificationPagePath } from "@apzhub/auth";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  loginPath,
  onboardingOrganisationPath,
  resolveCommerceCart,
  writeCommerceCartToStorage,
  type CommerceCart,
} from "@/lib/commercial/commerce-cart";

import { V3AcquisitionProgress } from "./v3-acquisition-progress";
import { v3PackageLabel } from "./v3-commercial-labels";

export function V3Account({
  registrationOpen,
}: {
  readonly registrationOpen: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [cart, setCart] = useState<CommerceCart | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const resolved = resolveCommerceCart(searchParams);
    setCart(resolved);
    if (resolved) writeCommerceCartToStorage(resolved);
  }, [searchParams]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!cart) {
      setError("Choose what you need first, then create your account.");
      return;
    }
    if (!agree) {
      setError("Please agree to the Terms and Privacy Policy.");
      return;
    }
    setLoading(true);
    setError(null);
    const name = `${firstName.trim()} ${lastName.trim()}`.trim();
    const next = onboardingOrganisationPath(cart);
    const result = await signUp.email({
      name,
      email,
      password,
      callbackURL: verificationPagePath(next, "verified"),
    });
    setLoading(false);
    if (result.error) {
      setError(result.error.message ?? "We could not create your account.");
      return;
    }
    router.push(verificationPagePath(next));
    router.refresh();
  }

  const packages = (cart?.packageIds ?? []).map((id) => ({
    id,
    ...v3PackageLabel(id),
  }));

  return (
    <div data-testid="v3-account-page">
      <section className="px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-3xl">
          <V3AcquisitionProgress current="account" />
          <p className="mt-8 text-xs font-semibold tracking-[0.2em] text-[var(--v3-primary)] uppercase">
            Account
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-[var(--v3-navy)] sm:text-5xl">
            Create your APZHUB account.
          </h1>
          <p className="mt-6 text-base leading-7 text-[var(--v3-slate-dark)]">
            We only need enough to identify you as the first Organisation Admin. Next
            you will create the organisation that holds your people, products and
            access.
          </p>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
        <div className="v3-card mx-auto max-w-3xl p-8 sm:p-10">
          {packages.length > 0 ? (
            <p className="text-sm text-[var(--v3-slate-dark)]">
              Starting with{" "}
              <span className="font-semibold text-[var(--v3-navy)]">
                {packages.map((pkg) => pkg.title).join(", ")}
              </span>
              .
            </p>
          ) : (
            <div data-testid="v3-account-missing-selection">
              <p className="text-base text-[var(--v3-slate-dark)]">
                Account creation follows an intentional selection. Choose what your
                organisation needs first.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="/marketplace" className="v3-landing-btn-primary">
                  Choose a starting point
                </a>
                <a href="/contact" className="v3-landing-btn-secondary">
                  Talk to us
                </a>
              </div>
            </div>
          )}

          {packages.length > 0 && !registrationOpen ? (
            <div className="mt-8" data-testid="v3-account-closed">
              <p className="text-base text-[var(--v3-slate-dark)]">
                Self-serve account creation is not enabled here. Talk to us, or sign in
                if you already have an APZHUB account.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="/contact" className="v3-landing-btn-primary">
                  Talk to us
                </a>
                <a href={loginPath(cart)} className="v3-landing-btn-secondary">
                  Sign in
                </a>
              </div>
            </div>
          ) : null}

          {packages.length > 0 && registrationOpen ? (
            <form
              className="mt-8 flex flex-col gap-5"
              onSubmit={(e) => void handleSubmit(e)}
            >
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
              <div className="grid gap-5 sm:grid-cols-2">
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
              </div>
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
                  <a href="/legal/terms" className="underline">
                    Terms
                  </a>{" "}
                  and{" "}
                  <a href="/legal/privacy" className="underline">
                    Privacy Policy
                  </a>
                  .
                </span>
              </label>
              {error ? (
                <p className="text-sm text-red-700" role="alert">
                  {error}
                </p>
              ) : null}
              <button
                type="submit"
                className="v3-landing-btn-primary w-full sm:w-auto"
                disabled={loading || !agree}
                data-testid="register-submit"
              >
                {loading ? "Creating…" : "Continue"}
              </button>
            </form>
          ) : null}

          {packages.length > 0 && registrationOpen ? (
            <p className="mt-8 text-sm text-[var(--v3-slate)]">
              Already have an account?{" "}
              <a
                href={loginPath(cart)}
                className="font-semibold text-[var(--v3-primary)]"
              >
                Sign in
              </a>
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
