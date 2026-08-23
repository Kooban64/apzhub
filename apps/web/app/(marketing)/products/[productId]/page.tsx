import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { V3ApzpenPillar } from "@/components/marketing/v3-landing/v3-pillar-apzpen";
import { V3ApzprdPillar } from "@/components/marketing/v3-landing/v3-pillar-apzprd";
import { V3ApzqepPillar } from "@/components/marketing/v3-landing/v3-pillar-apzqep";
import {
  MarketingCtaGroup,
  MarketingEyebrow,
  MarketingHeading,
  MarketingLead,
  MarketingSection,
} from "@/components/marketing/marketing-ui";
import { getPublicProduct } from "@/lib/marketing/product-catalogue";

const PILLAR_METADATA: Record<
  string,
  { title: string; description: string; canonical: string }
> = {
  apzprd: {
    title: "APZPRD — Run the work",
    description:
      "Projects, time, support, workflow, knowledge and analytics in one connected APZHUB Pillar.",
    canonical: "https://apzhub.com/products/apzprd",
  },
  apzqep: {
    title: "APZQEP — Assure the quality",
    description:
      "Plan quality, test, understand risk, assess readiness and certify — connected quality for your organisation.",
    canonical: "https://apzhub.com/products/apzqep",
  },
  qep: {
    title: "APZQEP — Assure the quality",
    description:
      "Plan quality, test, understand risk, assess readiness and certify — connected quality for your organisation.",
    canonical: "https://apzhub.com/products/apzqep",
  },
  apzpen: {
    title: "APZPEN — Strengthen the security",
    description:
      "Authorised security testing from scope to report, with evidence your organisation can stand behind.",
    canonical: "https://apzhub.com/products/apzpen",
  },
  pen: {
    title: "APZPEN — Strengthen the security",
    description:
      "Authorised security testing from scope to report, with evidence your organisation can stand behind.",
    canonical: "https://apzhub.com/products/apzpen",
  },
};

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ readonly productId: string }>;
}): Promise<Metadata> {
  const { productId } = await params;
  const pillar = PILLAR_METADATA[productId];
  if (pillar) {
    return {
      title: pillar.title,
      description: pillar.description,
      metadataBase: new URL("https://apzhub.com"),
      alternates: { canonical: pillar.canonical },
      openGraph: {
        url: pillar.canonical,
        title: pillar.title,
        description: pillar.description,
        siteName: "APZHUB",
        type: "website",
      },
    };
  }
  const product = getPublicProduct(productId);
  return {
    title: product ? `${product.name} — APZHUB` : "APZHUB products",
    metadataBase: new URL("https://apzhub.com"),
  };
}

function ModuleDetail({ productId }: { readonly productId: string }) {
  const product = getPublicProduct(productId);
  if (!product || product.kind !== "module") return null;

  return (
    <MarketingSection data-testid={`product-detail-${product.id}`}>
      <MarketingEyebrow>Product</MarketingEyebrow>
      <MarketingHeading>{product.name}</MarketingHeading>
      <MarketingLead>{product.summary}</MarketingLead>
      <div className="mt-8 space-y-4 text-sm text-[var(--color-muted-foreground)]">
        <p>
          <strong className="text-[var(--color-foreground)]">Licensing.</strong>{" "}
          Organisation entitlement is separate from per-user grants. Assign products and
          roles after purchase.
        </p>
        <p>
          <strong className="text-[var(--color-foreground)]">Works with.</strong> Same
          identity, organisation, and administration across APZPRD, APZQEP, and APZPEN.
        </p>
      </div>
      <MarketingCtaGroup
        primary={{ href: "/contact", label: "Talk to us" }}
        secondary={{ href: "/products", label: "All products" }}
      />
      <p className="mt-6 text-sm">
        <Link href="/marketplace" className="underline">
          Choose for your organisation
        </Link>
      </p>
    </MarketingSection>
  );
}

export default async function ProductDetailPage({
  params,
}: {
  readonly params: Promise<{ readonly productId: string }>;
}) {
  const { productId } = await params;

  if (productId === "apzprd") return <V3ApzprdPillar />;
  if (productId === "apzqep" || productId === "qep") return <V3ApzqepPillar />;
  if (productId === "apzpen" || productId === "pen") return <V3ApzpenPillar />;

  const product = getPublicProduct(productId);
  if (!product) notFound();
  return <ModuleDetail productId={productId} />;
}
