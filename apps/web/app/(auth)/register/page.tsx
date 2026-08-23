import Link from "next/link";
import { redirect } from "next/navigation";
import {
  isInviteCallbackPath,
  sanitizeAuthCallbackUrl,
} from "@apzhub/auth/callback-url";
import {
  isDevRegistrationAllowed,
  isSelfServeRegistrationAllowed,
} from "@apzhub/config";

import {
  accountPath,
  commerceCartFromSearchParams,
} from "@/lib/commercial/commerce-cart";

import { RegisterForm } from "./register-form";

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function RegistrationClosed() {
  return (
    <div data-testid="registration-closed">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--v3-navy)]">
        Account creation.
      </h1>
      <p className="mt-3 text-sm leading-6 text-[var(--v3-slate-dark)]">
        New commercial accounts start from a product selection. Invited teammates use
        their invitation link.
      </p>
      <div className="mt-8 flex flex-col gap-3">
        <Link href="/marketplace" className="v3-landing-btn-primary h-11">
          Choose a starting point
        </Link>
        <Link href="/login" className="v3-auth-link text-center">
          Sign in
        </Link>
      </div>
    </div>
  );
}

export default async function RegisterPage({
  searchParams,
}: {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["package", "packages", "plan", "seats"] as const) {
    const text = first(params[key]);
    if (text) query.set(key, text);
  }
  const cart = commerceCartFromSearchParams(query);
  if (cart) {
    redirect(accountPath(cart));
  }

  const callbackUrl = sanitizeAuthCallbackUrl(first(params.callbackUrl));
  const inviteRegistration = isInviteCallbackPath(callbackUrl);

  if (
    !inviteRegistration &&
    !isDevRegistrationAllowed() &&
    !isSelfServeRegistrationAllowed()
  ) {
    return <RegistrationClosed />;
  }

  return <RegisterForm />;
}
