"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  commerceCartToQuery,
  resolveCommerceCart,
  writeCommerceCartToStorage,
  type CommerceCart,
} from "@/lib/commercial/commerce-cart";

import { V3AcquisitionProgress } from "@/components/marketing/v3-landing/v3-acquisition-progress";
import {
  v3PackageLabel,
  v3PlanLabel,
} from "@/components/marketing/v3-landing/v3-commercial-labels";

type QuoteLine = {
  readonly packageId: string;
  readonly name: string;
  readonly amountCents: number;
  readonly currency: string;
};

type QuotePayload =
  | {
      readonly ok: true;
      readonly quoteId: string;
      readonly lines: readonly QuoteLine[];
      readonly subtotalCents: number;
      readonly discountCents?: number;
      readonly taxCents: number;
      readonly totalCents: number;
      readonly currency: string;
      readonly expiresAt?: string;
    }
  | {
      readonly ok: false;
      readonly code: string;
      readonly message: string;
      readonly missingPriceFields?: readonly string[];
    };

function formatMoney(cents: number, currency: string): string {
  if (cents <= 0) return "To be confirmed";
  try {
    return new Intl.NumberFormat("en-ZA", {
      style: "currency",
      currency,
    }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency}`;
  }
}

export function CheckoutClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [cart, setCart] = useState<CommerceCart | null>(null);
  const [quote, setQuote] = useState<QuotePayload | null>(null);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [quoteLoading, setQuoteLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    const resolved = resolveCommerceCart(searchParams);
    setCart(resolved);
    if (resolved) writeCommerceCartToStorage(resolved);
  }, [searchParams]);

  useEffect(() => {
    if (!cart?.packageIds.length) {
      setQuote(null);
      setQuoteLoading(false);
      return;
    }
    const countryCode = searchParams.get("country")?.trim().toUpperCase() || "ZA";
    let cancelled = false;
    setQuoteLoading(true);
    void (async () => {
      try {
        const res = await fetch("/api/v1/commerce/quote", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            packageIds: cart.packageIds,
            seats: cart.seats,
            countryCode,
          }),
        });
        const body = (await res.json()) as {
          data?: { quote?: QuotePayload };
        };
        if (!cancelled) {
          setQuote(body.data?.quote ?? null);
        }
      } catch {
        if (!cancelled) setQuote(null);
      } finally {
        if (!cancelled) setQuoteLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [cart, searchParams]);

  async function startCheckout() {
    if (!cart?.packageIds.length) return;
    if (!quote || !quote.ok) return;
    setLoading(true);
    setError(null);
    try {
      const countryCode = searchParams.get("country")?.trim().toUpperCase() || "ZA";
      const res = await fetch("/api/v1/commerce/checkout/create", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          packageIds: cart.packageIds,
          seats: cart.seats,
          planId: cart.planId,
          quoteId: quote.quoteId,
          countryCode,
        }),
      });
      const body = (await res.json()) as {
        data?: {
          checkout?: { processUrl?: string; fields?: Record<string, string> };
        };
        error?: { message?: string };
      };
      if (res.status === 401) {
        router.push(
          `/login?callbackUrl=${encodeURIComponent(`/pricing/checkout?${commerceCartToQuery(cart)}`)}`,
        );
        return;
      }
      if (!res.ok) {
        throw new Error(
          body.error?.message ?? "Payment cannot start until pricing is confirmed.",
        );
      }
      setCheckoutUrl(body.data?.checkout?.processUrl ?? null);
      setFields(body.data?.checkout?.fields ?? null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const pricingBlocked = Boolean(
    quote && !quote.ok && quote.code === "pricing_unavailable",
  );
  const e2eHooks = process.env.NEXT_PUBLIC_E2E_TEST_HOOKS === "true";
  const packages = (cart?.packageIds ?? []).map((id) => ({
    id,
    ...v3PackageLabel(id),
  }));

  return (
    <div data-testid="v3-checkout-page">
      <section className="px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-3xl">
          <V3AcquisitionProgress current={checkoutUrl ? "payment" : "plan"} />
          <p className="mt-8 text-xs font-semibold tracking-[0.2em] text-[var(--v3-primary)] uppercase">
            Plan
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-[var(--v3-navy)] sm:text-5xl">
            Confirm what you are buying.
          </h1>
          <p className="mt-6 text-base leading-7 text-[var(--v3-slate-dark)]">
            Payment starts only when an authoritative amount exists. Your organisation
            is already in place.
          </p>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
        <div className="v3-card mx-auto max-w-3xl p-8 sm:p-10">
          <p className="text-xs font-semibold tracking-[0.2em] text-[var(--v3-slate)] uppercase">
            Your selection
          </p>
          {packages.length > 0 ? (
            <ul className="mt-4 space-y-4">
              {packages.map((pkg) => (
                <li key={pkg.id}>
                  <p className="text-lg font-semibold text-[var(--v3-navy)]">
                    {pkg.title}
                  </p>
                  <p className="text-sm text-[var(--v3-slate)]">{pkg.products}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-[var(--v3-slate-dark)]">
              Nothing is selected. Choose a starting point first.
            </p>
          )}
          <p className="mt-4 text-sm text-[var(--v3-slate-dark)]">
            {v3PlanLabel(cart?.planId)}
            {cart?.seats
              ? ` · ${cart.seats} ${cart.seats === 1 ? "user" : "users"}`
              : null}
          </p>

          <div className="mt-8 border-t border-[var(--v3-border)] pt-8">
            <h2 className="text-lg font-semibold text-[var(--v3-navy)]">Amount</h2>
            {quoteLoading ? (
              <p className="mt-3 text-sm text-[var(--v3-slate)]">Confirming amount…</p>
            ) : quote?.ok ? (
              <ul className="mt-4 space-y-2 text-sm">
                {quote.lines.map((line) => (
                  <li key={line.packageId} className="flex justify-between gap-4">
                    <span>{v3PackageLabel(line.packageId).title}</span>
                    <span>{formatMoney(line.amountCents, line.currency)}</span>
                  </li>
                ))}
                {quote.taxCents > 0 ? (
                  <li className="flex justify-between gap-4 text-[var(--v3-slate)]">
                    <span>Tax</span>
                    <span>{formatMoney(quote.taxCents, quote.currency)}</span>
                  </li>
                ) : null}
                <li className="flex justify-between gap-4 border-t border-[var(--v3-border)] pt-2 font-semibold">
                  <span>Total</span>
                  <span>{formatMoney(quote.totalCents, quote.currency)}</span>
                </li>
              </ul>
            ) : pricingBlocked ? (
              <div className="mt-4" data-testid="v3-checkout-pricing-unavailable">
                <p className="text-sm leading-6 text-[var(--v3-slate-dark)]">
                  Published package amounts are not set, so self-service payment cannot
                  continue. We will confirm pricing with you.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href="/contact" className="v3-landing-btn-primary">
                    Talk to us
                  </a>
                  <a href="/selection" className="v3-landing-btn-secondary">
                    Review selection
                  </a>
                </div>
              </div>
            ) : quote && !quote.ok ? (
              <p className="mt-3 text-sm text-red-700" role="alert">
                This selection cannot be paid for yet. Talk to us if you need help.
              </p>
            ) : (
              <p className="mt-3 text-sm text-[var(--v3-slate)]">
                Select products to continue.
              </p>
            )}
          </div>

          {!checkoutUrl && !pricingBlocked && quote?.ok ? (
            <div className="mt-10 space-y-4">
              <label className="flex items-start gap-2 text-sm text-[var(--v3-slate-dark)]">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                  data-testid="checkout-agree"
                />
                <span>
                  I agree to the{" "}
                  <a href="/legal/terms" className="underline">
                    Terms
                  </a>{" "}
                  and to billing for this selection.
                </span>
              </label>
              {error ? (
                <p className="text-sm text-red-700" role="alert">
                  {error}
                </p>
              ) : null}
              <button
                type="button"
                className="v3-landing-btn-primary"
                disabled={!agree || loading || quoteLoading || !cart?.packageIds.length}
                onClick={() => void startCheckout()}
                data-testid="checkout-start-trial"
              >
                {loading ? "Preparing…" : "Continue to payment"}
              </button>
            </div>
          ) : null}

          {checkoutUrl && fields ? (
            <div className="mt-10 space-y-4">
              <p className="text-sm leading-6 text-[var(--v3-slate-dark)]">
                Continue to pay securely. Your products become available only after
                payment is verified.
              </p>
              <form
                method="POST"
                action={checkoutUrl}
                data-testid="payfast-checkout-form"
              >
                {Object.entries(fields).map(([key, value]) => (
                  <input key={key} type="hidden" name={key} value={value} />
                ))}
                <button type="submit" className="v3-landing-btn-primary">
                  Pay now
                </button>
              </form>
              {e2eHooks ? (
                <div className="flex flex-col gap-2 text-sm">
                  <a
                    href="/checkout/processing?payfast=return"
                    className="underline"
                    data-testid="checkout-sandbox-return"
                  >
                    Test return
                  </a>
                  <a href="/checkout/fail?payfast=cancel" className="underline">
                    Test cancel
                  </a>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
