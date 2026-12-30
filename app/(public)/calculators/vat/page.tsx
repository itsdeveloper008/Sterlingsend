import type { Metadata } from "next";
import Link from "next/link";
import { MarketingShell } from "@/features/marketing/components/marketing-shell";
import { VatCalculator } from "@/features/guides/components/vat-calculator";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { pageSocialMetadata } from "@/lib/seo/open-graph";

const title = "UK VAT Calculator: Add or Remove VAT";
const description =
  "Free UK VAT calculator. Add or remove VAT from a net or gross amount at 20%, 5% or 0%, with reverse VAT to check your figures. Simple and works on any device.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/calculators/vat" },
  ...pageSocialMetadata({ path: "/calculators/vat", title, description }),
};

const linkClass = "underline underline-offset-2";
const h2Class = "mt-12 text-xl font-semibold text-foreground";
const textClass = "mt-3 text-[var(--body-text)]";

/** GOV.UK VAT rates. */
const RATES = [
  { rate: "20%", name: "Standard rate", applies: "Most goods and services" },
  { rate: "5%", name: "Reduced rate", applies: "Some items, such as home energy and children's car seats" },
  { rate: "0%", name: "Zero rate", applies: "Most food and children's clothes" },
];

const FAQ = [
  {
    question: "Why can I not just take 20% off the total?",
    answer:
      "Because VAT is 20% of the price before VAT, not of the total. Taking 20% off £120 gives £96, but the correct price before VAT is £100.",
  },
  {
    question: "Is 0% VAT the same as exempt?",
    answer:
      "No. Zero-rated sales are still taxable and count towards your VAT turnover. Exempt items, such as postage stamps and many financial services, are outside the VAT you charge.",
  },
  {
    question: "Should I charge VAT if I am not registered?",
    answer:
      "No. Only VAT-registered businesses can charge VAT or show a VAT number on an invoice.",
  },
];

export default function VatCalculatorPage() {
  return (
    <MarketingShell>
      <article className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:py-24">
        <p className="text-sm font-medium text-[var(--brand-700)]">Calculator</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          UK VAT calculator
        </h1>
        <p className="mt-4 text-base text-[var(--body-text)]">
          Short answer: enter a net or gross amount, pick a VAT rate (20 percent
          is the default), and see the VAT and the other side of the figure.
          Reverse VAT starts from the gross total.
        </p>
        <VatCalculator />

        <h2 className={h2Class}>How to add VAT</h2>
        <p className={textClass}>
          Multiply the price before VAT by the rate. For a £250 job at 20%, the
          VAT is £250 × 0.20 = £50, so the customer pays £300. A quick way to
          get the total is to multiply by 1.20.
        </p>

        <h2 className={h2Class}>How to remove VAT from a total</h2>
        <p className={textClass}>
          Divide the total by 1.20 for the 20% rate, or by 1.05 for the 5% rate.
          For a £300 receipt at 20%, the price before VAT is £300 ÷ 1.20 = £250
          and the VAT is £50. Choose Reverse VAT above to do this for you.
        </p>

        <h2 className={h2Class}>UK VAT rates</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-[var(--body-text)]">
          {RATES.map((item) => (
            <li key={item.rate}>
              <strong className="font-semibold text-foreground">
                {item.name}, {item.rate}:
              </strong>{" "}
              {item.applies}
            </li>
          ))}
        </ul>

        <h2 className={h2Class}>Common questions</h2>
        <dl className="mt-4 space-y-4">
          {FAQ.map((item) => (
            <div key={item.question}>
              <dt className="font-medium text-foreground">{item.question}</dt>
              <dd className="mt-1 text-[var(--body-text)]">{item.answer}</dd>
            </div>
          ))}
        </dl>

        <h2 className={h2Class}>Putting VAT on an invoice</h2>
        <p className={textClass}>
          A VAT invoice needs more than the right total. See{" "}
          <Link className={linkClass} href={routes.guideUkInvoice}>
            what a UK invoice must include
          </Link>
          , or start from the{" "}
          <Link className={linkClass} href="/templates/contractor-invoice-template">
            contractor invoice template with VAT
          </Link>
          . If a business customer pays late, the{" "}
          <Link className={linkClass} href={routes.calcLateInterest}>
            late payment interest calculator
          </Link>{" "}
          shows what you can add.
        </p>

        <p className="mt-10 text-sm text-[var(--secondary-text)]">
          Last updated: 31 December 2026. Rates and rules can change. Check{" "}
          <a
            className="underline underline-offset-2"
            href="https://www.gov.uk/vat-rates"
            rel="noopener noreferrer"
            target="_blank"
          >
            GOV.UK VAT rates
          </a>
          .
        </p>
        <Link
          href={routes.createInvoice}
          className="mt-8 inline-flex h-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-700)] px-5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)]"
        >
          Turn this into an invoice
        </Link>
        <p className="mt-4 text-xs text-[var(--secondary-text)]">
          {siteConfig.name} does not give tax advice.
        </p>
      </article>
    </MarketingShell>
  );
}
