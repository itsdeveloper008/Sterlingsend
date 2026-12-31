import type { Metadata } from "next";
import Link from "next/link";
import { MarketingShell } from "@/features/marketing/components/marketing-shell";
import { LateInterestCalculator } from "@/features/guides/components/late-interest-calculator";
import { routes } from "@/config/routes";
import { pageSocialMetadata } from "@/lib/seo/open-graph";

const title = "Late Payment Interest Calculator UK";
const description =
  "Estimate UK statutory interest and fixed compensation under the Late Payment of Commercial Debts Act. Enter the date it became late to fill in the base rate.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/calculators/late-payment-interest" },
  ...pageSocialMetadata({ path: "/calculators/late-payment-interest", title, description }),
};

const GOV_INTEREST =
  "https://www.gov.uk/late-commercial-payments-interest-debt-recovery/charging-interest-commercial-debt";
const GOV_COSTS =
  "https://www.gov.uk/late-commercial-payments-interest-debt-recovery/claim-debt-recovery-costs";
const BANK_RATE = "https://www.bankofengland.co.uk/monetary-policy/the-interest-rate-bank-rate";

const linkClass = "underline underline-offset-2";
const h2Class = "mt-12 text-xl font-semibold text-foreground";
const textClass = "mt-3 text-[var(--body-text)]";

/** GOV.UK: claim debt recovery costs. */
const FIXED_SUMS = [
  { debt: "Up to £999.99", sum: "£40" },
  { debt: "£1,000 to £9,999.99", sum: "£70" },
  { debt: "£10,000 or more", sum: "£100" },
];

const FAQ = [
  {
    question: "Can I charge this to a private customer?",
    answer:
      "No. Statutory interest is for business-to-business debts. For a private customer, look at what your contract says.",
  },
  {
    question: "What if my contract already sets an interest rate?",
    answer:
      "Then you normally use the rate in the contract. You cannot claim statutory interest if a different rate has been agreed.",
  },
  {
    question: "When does a payment become late?",
    answer:
      "The day after the agreed payment date. If you did not agree a date, it is late 30 days after the customer gets the invoice, or the goods or service if that is later.",
  },
  {
    question: "How do I add the interest?",
    answer:
      "Send a new invoice that shows the original amount, the interest and the fixed sum. You can charge the fixed sum once for each late payment.",
  },
];

export default function LatePaymentInterestPage() {
  return (
    <MarketingShell>
      <article className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:py-24">
        <p className="text-sm font-medium text-[var(--brand-700)]">Calculator</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          UK late payment interest calculator
        </h1>
        <p className="mt-4 text-base text-[var(--body-text)]">
          Short answer: for many business-to-business debts in the UK, you can
          claim statutory interest at the Bank of England base rate plus 8
          percent, plus a fixed compensation amount that depends on the size of
          the debt.
        </p>
        <LateInterestCalculator />

        <h2 className={h2Class}>Worked example</h2>
        <p className={textClass}>
          A business customer pays a £1,000 invoice 30 days late. It became
          late on 15 January 2027, so the rate is the Bank of England rate on
          31 December 2026, which was 4%. The yearly rate is 4% + 8% = 12%,
          which is £120 a year on £1,000. For 30 days that is £120 ÷ 365 × 30 =
          £9.86. The fixed sum for a £1,000 debt is £70, so the total to add is
          £79.86.
        </p>

        <h2 className={h2Class}>Fixed sums you can add</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-[var(--body-text)]">
          {FIXED_SUMS.map((item) => (
            <li key={item.debt}>
              {item.debt}: <strong className="font-semibold text-foreground">{item.sum}</strong>
            </li>
          ))}
        </ul>
        <p className={textClass}>
          If recovering the debt reasonably costs you more than this, you may be
          able to claim the extra. See{" "}
          <a className={linkClass} href={GOV_COSTS} rel="noopener noreferrer" target="_blank">
            GOV.UK on debt recovery costs
          </a>
          .
        </p>

        <h2 className={h2Class}>Which base rate to use</h2>
        <p className={textClass}>
          The rate is fixed for six months at a time. If the payment became late
          between 1 January and 30 June, use the Bank of England rate on the 31
          December before. If it became late between 1 July and 31 December, use
          the rate on 30 June that year. This is the rule in England, Wales and
          Northern Ireland. Scotland has its own order, so check it if your
          contract is Scottish. You can look up past rates on the{" "}
          <a className={linkClass} href={BANK_RATE} rel="noopener noreferrer" target="_blank">
            Bank of England website
          </a>
          .
        </p>

        <h2 className={h2Class}>Common questions</h2>
        <dl className="mt-4 space-y-4">
          {FAQ.map((item) => (
            <div key={item.question}>
              <dt className="font-medium text-foreground">{item.question}</dt>
              <dd className="mt-1 text-[var(--body-text)]">{item.answer}</dd>
            </div>
          ))}
        </dl>

        <h2 className={h2Class}>Avoid late payment next time</h2>
        <p className={textClass}>
          Put a clear due date and your bank details on every invoice. The guide
          to{" "}
          <Link className={linkClass} href={routes.guideUkInvoice}>
            what a UK invoice must include
          </Link>{" "}
          has a full checklist, and the{" "}
          <Link className={linkClass} href={routes.calcVat}>
            VAT calculator
          </Link>{" "}
          helps you check the total before you send it.
        </p>

        <p className="mt-10 text-sm text-[var(--secondary-text)]">
          Last updated: 31 December 2026. Source:{" "}
          <a className={linkClass} href={GOV_INTEREST} rel="noopener noreferrer" target="_blank">
            GOV.UK on charging interest
          </a>
          . This is a working estimate, not legal
          advice. Confirm eligibility and the correct reference rate on GOV.UK.
        </p>
        <Link
          href={routes.createInvoice}
          className="mt-8 inline-flex h-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-700)] px-5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)]"
        >
          Turn this into an invoice
        </Link>
      </article>
    </MarketingShell>
  );
}
