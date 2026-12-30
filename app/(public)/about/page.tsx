import type { Metadata } from "next";
import Link from "next/link";
import { MarketingShell } from "@/features/marketing/components/marketing-shell";
import { siteConfig } from "@/config/site";
import { routes } from "@/config/routes";
import { PDF_TOOLS } from "@/features/pdf-tools/catalog";
import { INVOICE_TEMPLATE_COUNT } from "@/pdf/templates/catalog";
import { pageSocialMetadata } from "@/lib/seo/open-graph";

const title = "About SterlingSend";
const description =
  "SterlingSend is a free UK invoice generator and PDF toolkit by Onixs AI Limited, for freelancers and small businesses. What it does and how files are handled.";

export const metadata: Metadata = {
  // Absolute: the layout template would append "| SterlingSend" again.
  title: { absolute: title },
  description,
  alternates: { canonical: routes.about },
  ...pageSocialMetadata({ path: routes.about, title, description }),
};

const linkClass = "underline underline-offset-2";

export default function AboutPage() {
  return (
    <MarketingShell>
      <article className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:py-24">
        <p className="text-sm font-medium text-[var(--brand-700)]">About</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          About {siteConfig.name}
        </h1>
        <div className="mt-6 space-y-5 text-[var(--body-text)]">
          <p>
            {siteConfig.name} is a free invoice generator and PDF toolkit built
            for UK freelancers, sole traders and small businesses. It exists to
            make the paperwork around getting paid quick: write a correct
            invoice, send it, and handle the PDFs that come with running a
            business.
          </p>

          <h2 className="pt-4 text-lg font-semibold text-foreground">
            Who runs {siteConfig.name}
          </h2>
          <p>
            {siteConfig.name} is built and run by{" "}
            <a href="https://onixs.ai/" className={linkClass}>
              Onixs AI Limited
            </a>
            .
          </p>
          <p>
            Registered in England and Wales, company number 14529955.
            Registered office: 85 Great Portland Street, First Floor, London,
            W1W 7LT.
          </p>

          <h2 className="pt-4 text-lg font-semibold text-foreground">
            What you can do here
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <Link href={routes.createInvoice} className={linkClass}>
                Create VAT and non-VAT invoices
              </Link>{" "}
              in pounds or other currencies, using {INVOICE_TEMPLATE_COUNT}{" "}
              templates, and download, print or share them as PDFs.
            </li>
            <li>
              Use{" "}
              <Link href={routes.tools} className={linkClass}>
                {PDF_TOOLS.length} PDF tools
              </Link>{" "}
              to merge, compress, convert, sign and edit documents.
            </li>
            <li>
              Check figures with the{" "}
              <Link href={routes.calcVat} className={linkClass}>
                VAT calculator
              </Link>{" "}
              and the{" "}
              <Link href={routes.calcLateInterest} className={linkClass}>
                late payment interest calculator
              </Link>
              , and see{" "}
              <Link href={routes.guideUkInvoice} className={linkClass}>
                what a UK invoice must include
              </Link>
              .
            </li>
          </ul>

          <h2 className="pt-4 text-lg font-semibold text-foreground">
            Free, with no account needed
          </h2>
          <p>
            Everything above works without signing up. Create an account only
            if you want to keep a history of your invoices, save clients and
            services, or reuse your business details.
          </p>

          <h2 className="pt-4 text-lg font-semibold text-foreground">
            How your files are handled
          </h2>
          <p>
            Most PDF tools run entirely in your browser, so your documents stay
            on your device and are never uploaded. Each tool page says how that
            tool works. Translate PDF is the exception: it sends the text of
            your document to a translation service. Read the{" "}
            <Link href={routes.privacy} className={linkClass}>
              privacy policy
            </Link>{" "}
            for the details, including what we store when you have an account.
          </p>

          <h2 className="pt-4 text-lg font-semibold text-foreground">
            Contact
          </h2>
          <p>
            Questions, feedback or a problem with an invoice? Email{" "}
            <a
              href={`mailto:${siteConfig.supportEmail}`}
              className={linkClass}
            >
              {siteConfig.supportEmail}
            </a>
            .
          </p>
        </div>
      </article>
    </MarketingShell>
  );
}
