"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { checkoutPath, resolveCommerceCart } from "@/lib/commercial/commerce-cart";

import { V3AcquisitionProgress } from "@/components/marketing/v3-landing/v3-acquisition-progress";

function FailInner() {
  const searchParams = useSearchParams();
  const cancelled = searchParams.get("payfast") === "cancel";
  const cart = resolveCommerceCart(searchParams);
  const retryHref = checkoutPath(cart);

  return (
    <div data-testid="checkout-fail">
      <section className="px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-3xl">
          <V3AcquisitionProgress current="payment" />
          <p className="mt-8 text-xs font-semibold tracking-[0.2em] text-[var(--v3-primary)] uppercase">
            Payment
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-[var(--v3-navy)] sm:text-5xl">
            {cancelled ? "Payment cancelled." : "Payment unsuccessful."}
          </h1>
          <p className="mt-6 text-base leading-7 text-[var(--v3-slate-dark)]">
            Nothing was activated. Your organisation and selection are still here if you
            want to try again or talk to us.
          </p>
        </div>
      </section>
      <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
        <div className="mx-auto flex max-w-3xl flex-wrap gap-3">
          <a
            href={retryHref}
            className="v3-landing-btn-primary"
            data-testid="checkout-try-again"
          >
            Try again
          </a>
          <a href="/contact" className="v3-landing-btn-secondary">
            Talk to us
          </a>
        </div>
      </section>
    </div>
  );
}

export default function CheckoutFailPage() {
  return (
    <Suspense fallback={<div className="px-4 py-16 text-sm">Loading…</div>}>
      <FailInner />
    </Suspense>
  );
}
