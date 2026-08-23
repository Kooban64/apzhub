"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { ProvisioningProgress } from "@/components/commerce/provisioning-progress";
import { V3AcquisitionProgress } from "@/components/marketing/v3-landing/v3-acquisition-progress";
import { v3ProductLabel } from "@/components/marketing/v3-landing/v3-commercial-labels";

function SuccessInner() {
  const searchParams = useSearchParams();
  const partial = searchParams.get("partial") === "1";
  const [productKeys, setProductKeys] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/v1/commerce/provisioning/status");
        if (!res.ok) return;
        const body = (await res.json()) as {
          data?: { productKeys?: string[] };
        };
        if (!cancelled) setProductKeys(body.data?.productKeys ?? []);
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div data-testid="checkout-success">
      <section className="px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-3xl">
          <V3AcquisitionProgress current="complete" />
          <p className="mt-8 text-xs font-semibold tracking-[0.2em] text-[var(--v3-primary)] uppercase">
            Complete
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-[var(--v3-navy)] sm:text-5xl">
            {partial
              ? "Your organisation is ready — some products are still finishing."
              : "You are ready to continue."}
          </h1>
          <p className="mt-6 text-base leading-7 text-[var(--v3-slate-dark)]">
            {partial
              ? "Payment was confirmed. Remaining setup is still in progress and will not be shown as complete until it is."
              : "Payment was confirmed. Continue into APZHUB with the products that are actually active."}
          </p>
        </div>
      </section>
      <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
        <div className="v3-card mx-auto max-w-3xl p-8 sm:p-10">
          {productKeys.length > 0 ? (
            <ul className="space-y-2 text-sm text-[var(--v3-navy)]">
              {productKeys.map((key) => (
                <li key={key}>{v3ProductLabel(key)}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--v3-slate-dark)]">
              Product access will appear here once provisioning reports it.
            </p>
          )}
          <ProvisioningProgress className="mt-8" />
          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href="/workspace/home"
              className="v3-landing-btn-primary"
              data-testid="checkout-continue-setup"
            >
              Continue to APZHUB
            </a>
            <a href="/onboarding/welcome" className="v3-landing-btn-secondary">
              Welcome
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="px-4 py-16 text-sm">Loading…</div>}>
      <SuccessInner />
    </Suspense>
  );
}
