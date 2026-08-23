"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { V3AcquisitionProgress } from "@/components/marketing/v3-landing/v3-acquisition-progress";

type ProvisionStatus = {
  overall: "pending" | "ready" | "partial";
  steps: Array<{ id: string; label: string; status: string }>;
  productKeys: string[];
  packageId?: string;
};

function ProcessingInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const payfast = searchParams.get("payfast");
  const [status, setStatus] = useState<ProvisionStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (payfast === "cancel") {
      router.replace("/checkout/fail?payfast=cancel");
      return;
    }
    let cancelled = false;
    let attempts = 0;
    const poll = async () => {
      try {
        const res = await fetch("/api/v1/commerce/provisioning/status");
        if (res.status === 401) {
          router.replace(
            `/login?callbackUrl=${encodeURIComponent("/checkout/processing")}`,
          );
          return;
        }
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const body = (await res.json()) as { data?: ProvisionStatus };
        if (cancelled) return;
        setStatus(body.data ?? null);
        if (body.data?.overall === "ready" || body.data?.overall === "partial") {
          router.replace(
            body.data.overall === "ready"
              ? "/checkout/success"
              : "/checkout/success?partial=1",
          );
          return;
        }
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      }
      attempts += 1;
      if (!cancelled && attempts < 20) {
        window.setTimeout(() => void poll(), 1500);
      } else if (!cancelled && attempts >= 20) {
        setError(
          "Payment is still being confirmed. We have not activated anything yet.",
        );
      }
    };
    void poll();
    return () => {
      cancelled = true;
    };
  }, [payfast, router]);

  return (
    <div data-testid="checkout-processing">
      <section className="px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-3xl">
          <V3AcquisitionProgress current="payment" />
          <p className="mt-8 text-xs font-semibold tracking-[0.2em] text-[var(--v3-primary)] uppercase">
            Payment
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-[var(--v3-navy)] sm:text-5xl">
            Confirming your payment.
          </h1>
          <p className="mt-6 text-base leading-7 text-[var(--v3-slate-dark)]">
            Access is granted only after payment is verified. This page will not pretend
            the purchase succeeded.
          </p>
        </div>
      </section>
      <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
        <div className="v3-card mx-auto max-w-3xl p-8 sm:p-10">
          {error ? (
            <div className="space-y-4">
              <p className="text-sm text-red-700" role="alert">
                {error}
              </p>
              <button
                type="button"
                className="v3-landing-btn-secondary"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          ) : (
            <ul className="space-y-3" aria-live="polite">
              {status?.steps?.length ? (
                status.steps.map((step) => (
                  <li
                    key={step.id}
                    className="flex items-center justify-between border-b border-[var(--v3-border)] py-2 text-sm"
                  >
                    <span>{step.label}</span>
                    <span className="text-[var(--v3-slate)] capitalize">
                      {step.status}
                    </span>
                  </li>
                ))
              ) : (
                <li className="text-sm text-[var(--v3-slate)]">
                  Waiting for confirmation…
                </li>
              )}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

export default function CheckoutProcessingPage() {
  return (
    <Suspense fallback={<div className="px-4 py-16 text-sm">Confirming…</div>}>
      <ProcessingInner />
    </Suspense>
  );
}
