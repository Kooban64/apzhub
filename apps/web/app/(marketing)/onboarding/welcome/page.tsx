"use client";

import { useEffect, useState } from "react";

import { V3AcquisitionProgress } from "@/components/marketing/v3-landing/v3-acquisition-progress";
import { v3ProductLabel } from "@/components/marketing/v3-landing/v3-commercial-labels";

export default function AdminWelcomePage() {
  const [productKeys, setProductKeys] = useState<string[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/v1/commerce/provisioning/status");
        if (!res.ok) {
          if (!cancelled) setProductKeys([]);
          return;
        }
        const body = (await res.json()) as { data?: { productKeys?: string[] } };
        if (!cancelled) setProductKeys(body.data?.productKeys ?? []);
      } catch {
        if (!cancelled) setProductKeys([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div data-testid="onboarding-welcome">
      <section className="px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-3xl">
          <V3AcquisitionProgress current="complete" />
          <p className="mt-8 text-xs font-semibold tracking-[0.2em] text-[var(--v3-primary)] uppercase">
            Welcome
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-[var(--v3-navy)] sm:text-5xl">
            Welcome to your organisation.
          </h1>
          <p className="mt-6 text-base leading-7 text-[var(--v3-slate-dark)]">
            This is your entry into APZHUB. Only products that are actually active are
            listed.
          </p>
        </div>
      </section>
      <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
        <div className="v3-card mx-auto max-w-3xl p-8 sm:p-10">
          {productKeys && productKeys.length > 0 ? (
            <ul className="space-y-3">
              {productKeys.map((key) => (
                <li key={key} className="text-[var(--v3-navy)]">
                  {v3ProductLabel(key)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--v3-slate-dark)]">
              {productKeys === null
                ? "Checking what you can access…"
                : "No products are reported as active yet. Continue to APZHUB — access is based on your organisation, not this list."}
            </p>
          )}
          <div className="mt-10">
            <a
              href="/workspace/home"
              className="v3-landing-btn-primary"
              data-testid="welcome-enter-workspace"
            >
              Continue to APZHUB
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
