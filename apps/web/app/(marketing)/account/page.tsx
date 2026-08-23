import type { Metadata } from "next";
import { Suspense } from "react";
import {
  isDevRegistrationAllowed,
  isSelfServeRegistrationAllowed,
} from "@apzhub/config";

import { V3Account } from "@/components/marketing/v3-landing/v3-account";

export const metadata: Metadata = {
  title: "Create your APZHUB account",
  description: "Create the account that will administer your organisation.",
  metadataBase: new URL("https://apzhub.com"),
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  const registrationOpen =
    isDevRegistrationAllowed() || isSelfServeRegistrationAllowed();
  return (
    <Suspense
      fallback={
        <div className="px-4 py-16 text-sm text-[var(--v3-slate)]">Loading…</div>
      }
    >
      <V3Account registrationOpen={registrationOpen} />
    </Suspense>
  );
}
