"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import {
  resolveCommerceCart,
  writeCommerceCartToStorage,
  type CommerceCart,
} from "@/lib/commercial/commerce-cart";

import { V3AcquisitionProgress } from "@/components/marketing/v3-landing/v3-acquisition-progress";
import { v3PackageLabel } from "@/components/marketing/v3-landing/v3-commercial-labels";

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

function OrganisationOnboardingFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [cart, setCart] = useState<CommerceCart | null>(null);
  const [name, setName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [country, setCountry] = useState("ZA");
  const [timezone, setTimezone] = useState("Africa/Johannesburg");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const resolved = resolveCommerceCart(searchParams);
    setCart(resolved);
    if (resolved) writeCommerceCartToStorage(resolved);
  }, [searchParams]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const slug = slugify(workspaceName || name);
      const res = await fetch("/api/v1/commerce/onboarding/organisation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          packageIds: cart?.packageIds,
          planId: cart?.planId ?? "plan.business",
          seats: cart?.seats ?? 1,
          countryCode: country,
          timezone,
        }),
      });
      const body = (await res.json()) as {
        data?: { checkoutHref?: string };
        error?: { message?: string };
      };
      if (res.status === 401) {
        router.push(
          `/login?callbackUrl=${encodeURIComponent("/onboarding/organisation")}`,
        );
        return;
      }
      if (!res.ok) {
        throw new Error(body.error?.message ?? `Onboarding failed (${res.status})`);
      }
      const href = body.data?.checkoutHref ?? "/pricing/checkout?plan=plan.business";
      router.push(href);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div data-testid="organisation-setup">
      <section className="px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-3xl">
          <V3AcquisitionProgress current="organisation" />
          <p className="mt-8 text-xs font-semibold tracking-[0.2em] text-[var(--v3-primary)] uppercase">
            Organisation
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-[var(--v3-navy)] sm:text-5xl">
            Create your organisation.
          </h1>
          <p className="mt-6 text-base leading-7 text-[var(--v3-slate-dark)]">
            Your organisation is the home for your people, products and access. We use
            this to keep work, quality and security in one place.
          </p>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
        <div className="v3-card mx-auto max-w-3xl p-8 sm:p-10">
          {cart ? (
            <p className="text-sm text-[var(--v3-slate-dark)]">
              Starting with{" "}
              <span className="font-semibold text-[var(--v3-navy)]">
                {cart.packageIds.map((id) => v3PackageLabel(id).title).join(", ")}
              </span>
              .
            </p>
          ) : (
            <p className="text-sm text-[var(--v3-slate-dark)]">
              You can still create the organisation. Choose products afterwards if you
              have not already.
            </p>
          )}

          <form
            className="mt-8 flex flex-col gap-5"
            onSubmit={(e) => void handleSubmit(e)}
          >
            <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--v3-navy)]">
              Organisation name
              <input
                className="v3-field"
                name="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!workspaceName) setWorkspaceName(e.target.value);
                }}
                required
                data-testid="onboarding-org-name"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--v3-navy)]">
              Workspace name
              <input
                className="v3-field"
                name="workspaceName"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                required
                data-testid="onboarding-workspace-name"
              />
              <span className="font-normal text-[var(--v3-slate)]">
                A short name for this organisation. It is not shown as a technical
                identifier.
              </span>
            </label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--v3-navy)]">
                Country
                <select
                  className="v3-field"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  data-testid="onboarding-country"
                >
                  <option value="ZA">South Africa</option>
                  <option value="GB">United Kingdom</option>
                  <option value="US">United States</option>
                  <option value="OTHER">Other</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--v3-navy)]">
                Timezone
                <select
                  className="v3-field"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  data-testid="onboarding-timezone"
                >
                  <option value="Africa/Johannesburg">Africa/Johannesburg</option>
                  <option value="Europe/London">Europe/London</option>
                  <option value="America/New_York">America/New_York</option>
                  <option value="UTC">UTC</option>
                </select>
              </label>
            </div>
            {error ? (
              <p className="text-sm text-red-700" role="alert">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              className="v3-landing-btn-primary w-full sm:w-auto"
              disabled={loading || !name.trim() || !workspaceName.trim()}
              data-testid="onboarding-org-submit"
            >
              {loading ? "Creating…" : "Continue"}
            </button>
          </form>
          <p className="mt-8 text-sm text-[var(--v3-slate)]">
            <a href="/marketplace" className="font-semibold text-[var(--v3-primary)]">
              Change selection
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}

export function OrganisationOnboardingForm() {
  return (
    <Suspense fallback={<div className="p-12 text-sm">Loading…</div>}>
      <OrganisationOnboardingFormInner />
    </Suspense>
  );
}
