import type { Metadata } from "next";
import { MarketingShell } from "@/features/marketing/components/marketing-shell";
import { TemplatesGallery } from "@/features/templates/components/templates-gallery";
import { INVOICE_TEMPLATE_COUNT } from "@/pdf/templates/catalog";
import { siteConfig } from "@/config/site";
import Link from "next/link";
import { routes } from "@/config/routes";
import { TRADE_TEMPLATE_PAGES } from "@/features/templates/lib/trade-pages";

const title = "Free UK Invoice Templates (PDF, VAT-Ready)";
const description = `Browse ${INVOICE_TEMPLATE_COUNT} free UK invoice templates by layout and colour. Pick one, fill in your details and download a professional PDF invoice. No account required.`;

export const metadata: Metadata = {
  title,
  description,
  metadataBase: new URL(siteConfig.canonicalUrl),
  alternates: {
    canonical: "/templates",
  },
  openGraph: {
    title,
    description,
    url: `${siteConfig.canonicalUrl}/templates`,
    siteName: siteConfig.name,
    locale: "en_GB",
    type: "website",
  },
};

export default function TemplatesPage() {
  return (
    <MarketingShell>
      <div
        className="ss-section bg-background"
        style={{ borderBottom: "1px solid var(--border-decorative)" }}
      >
        <div className="bonsai-container">
          <p className="ss-eyebrow">Gallery</p>
          <h1 className="bonsai-h1 mt-6">Free UK invoice templates</h1>
          <p className="bonsai-lead ss-measure mt-6">
            {INVOICE_TEMPLATE_COUNT} layouts. Pick a colour, then a layout. Your
            choice applies to the PDF you download and print.
          </p>
          <nav aria-label="Templates by business type" className="mt-8">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--secondary-text)]">
              Templates by business type
            </h2>
            <ul className="mt-3 flex flex-wrap gap-3">
              {TRADE_TEMPLATE_PAGES.map((page) => (
                <li key={page.slug}>
                  <Link
                    href={`${routes.templates}/${page.slug}`}
                    className="inline-flex h-10 items-center rounded-full border border-border-subtle bg-white px-4 text-sm font-medium text-foreground hover:border-[var(--brand-700)] hover:text-[var(--brand-700)]"
                  >
                    {page.h1}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <div className="ss-section bg-[var(--surface-muted)]">
        <div className="bonsai-container">
          <TemplatesGallery />
        </div>
      </div>
    </MarketingShell>
  );
}
