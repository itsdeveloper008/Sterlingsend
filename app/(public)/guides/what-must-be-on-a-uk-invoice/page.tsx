import type { Metadata } from "next";
import Link from "next/link";
import { MarketingShell } from "@/features/marketing/components/marketing-shell";
import { routes } from "@/config/routes";
import { pageSocialMetadata } from "@/lib/seo/open-graph";

const title = "What Must a UK Invoice Include? Checklist";
const description =
  "What a UK invoice must include, per GOV.UK: invoice number, supply date, your contact details and more, plus extra rules for sole traders, companies and VAT.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/guides/what-must-be-on-a-uk-invoice" },
  ...pageSocialMetadata({ path: "/guides/what-must-be-on-a-uk-invoice", title, description }),
};

const GOV_INVOICES =
  "https://www.gov.uk/invoicing-and-taking-payment-from-customers/invoices-what-they-must-include";
const GOV_PAYMENT_TERMS =
  "https://www.gov.uk/invoicing-and-taking-payment-from-customers/payment-obligations";
const GOV_LATE_INTEREST =
  "https://www.gov.uk/late-commercial-payments-interest-debt-recovery/charging-interest-commercial-debt";
const HMRC_VAT_NOTICE = "https://www.gov.uk/guidance/vat-guide-notice-700";

/** GOV.UK: "Your invoice must include". */
const CHECKS = [
  "A unique invoice number",
  "Your business name, address and contact details, such as an email or phone number",
  "The name and address of the customer you are invoicing",
  "A clear description of what you are charging for",
  "The date the goods or services were provided (the supply date)",
  "The date of the invoice",
  "The amount or amounts being charged",
  "The VAT amount, if you charge VAT",
  "The total amount owed",
];

const RECOMMENDED = [
  "Payment terms or a due date, so the client knows when to pay",
  "How to pay you: account name, sort code and account number",
  "A purchase order or reference number if the client gave you one",
];

const VAT_ITEMS = [
  "Your VAT registration number",
  "The time of supply (tax point), if it differs from the invoice date",
  "For each item: the price before VAT, the quantity and the VAT rate",
  "The total before VAT, the total VAT and the amount due",
];

const EXAMPLE_ITEMS = [
  { description: "Website design, 3 pages", qty: 1, price: 900 },
  { description: "Copywriting (hours)", qty: 4, price: 45 },
];

const money = (n: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);

const linkClass = "underline underline-offset-2";
const h2Class = "mt-12 text-xl font-semibold text-foreground";

export default function UkInvoiceGuidePage() {
  const net = EXAMPLE_ITEMS.reduce((sum, item) => sum + item.qty * item.price, 0);
  const vat = net * 0.2;

  return (
    <MarketingShell showScrollProgress>
      <article className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:py-24">
        <p className="text-sm font-medium text-[var(--brand-700)]">Guide</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          What must be on a UK invoice
        </h1>
        <p className="mt-4 text-base text-[var(--body-text)]">
          Short answer: a UK invoice must show who you are and how to contact
          you, who you are billing, what you supplied and when, the invoice
          number and date, and how much is owed. Sole traders, limited
          companies and VAT-registered businesses each have a few extra rules.
        </p>

        <h2 className={h2Class}>Every invoice must include</h2>
        <p className="mt-3 text-[var(--body-text)]">
          This is the list from{" "}
          <a className={linkClass} href={GOV_INVOICES} rel="noopener noreferrer" target="_blank">
            GOV.UK
          </a>
          . It applies whether or not you are VAT registered.
        </p>
        <ul className="mt-4 space-y-2">
          {CHECKS.map((item) => (
            <li key={item} className="flex gap-2 text-[var(--body-text)]">
              <span aria-hidden className="text-[var(--brand-700)]">
                ✓
              </span>
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[var(--body-text)]">
          Not required by law, but worth adding so you get paid faster:
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[var(--body-text)]">
          {RECOMMENDED.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h2 className={h2Class}>If you are a sole trader</h2>
        <p className="mt-3 text-[var(--body-text)]">Your invoice must also show:</p>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[var(--body-text)]">
          <li>Your own name, and any business name you trade under</li>
          <li>
            If you use a business name, an address where legal documents can
            be delivered to you
          </li>
        </ul>

        <h2 className={h2Class}>If you are a limited company</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[var(--body-text)]">
          <li>
            Use the full company name exactly as it appears on your certificate
            of incorporation, including &ldquo;Ltd&rdquo; or
            &ldquo;Limited&rdquo;.
          </li>
          <li>
            You do not have to name your directors. If you name any of them,
            you must name all of them.
          </li>
        </ul>

        <h2 className={h2Class}>If you are VAT registered</h2>
        <p className="mt-3 text-[var(--body-text)]">
          When you and your customer are both VAT registered, you must give a
          VAT invoice. On top of everything above, a full VAT invoice shows:
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[var(--body-text)]">
          {VAT_ITEMS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="mt-4 text-[var(--body-text)]">
          Items at the zero rate still count: show them at 0%. If you sell to
          the public and a sale is £250 or less including VAT, you can give a
          simplified VAT invoice instead. HMRC sets out the full rules in{" "}
          <a className={linkClass} href={HMRC_VAT_NOTICE} rel="noopener noreferrer" target="_blank">
            VAT Notice 700
          </a>
          . To check a VAT figure, use the{" "}
          <Link href={routes.calcVat} className={linkClass}>
            UK VAT calculator
          </Link>
          .
        </p>
        <p className="mt-4 text-[var(--body-text)]">
          If you are not VAT registered, do not charge VAT or show a VAT
          number. You have to register once your VAT-taxable turnover goes over
          £90,000 in a 12-month period.
        </p>

        <h2 className={h2Class}>Example: a VAT invoice from a sole trader</h2>
        <p className="mt-3 text-[var(--body-text)]">
          Jo Smith trades as North Design and is VAT registered. Here is how
          her invoice to a client covers each rule.
        </p>
        <div className="mt-5 overflow-hidden rounded-[var(--radius-lg)] border border-border-subtle bg-card text-sm text-[var(--body-text)]">
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div>
              <p className="font-semibold text-foreground">
                Jo Smith, trading as North Design
              </p>
              <p>14 Quay Street, Bristol BS1 4AX</p>
              <p>jo@northdesign.example · 0117 000 0000</p>
              <p>VAT no. GB123456789</p>
            </div>
            <div className="sm:text-right">
              <p className="font-semibold text-foreground">Invoice INV-0042</p>
              <p>Invoice date: 3 March 2026</p>
              <p>Supply date: 28 February 2026</p>
              <p>Due: 17 March 2026 (14 days)</p>
            </div>
          </div>
          <div className="border-t border-border-subtle px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--secondary-text)]">
              Billed to
            </p>
            <p>Acme Ltd, 88 King Street, Manchester M2 4WQ</p>
          </div>
          <div className="overflow-x-auto border-t border-border-subtle">
          <table className="w-full text-[13px] sm:text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-[var(--secondary-text)]">
                <th scope="col" className="px-3 py-2 sm:px-5 font-semibold">Description</th>
                <th scope="col" className="px-1.5 py-2 sm:px-2 text-right font-semibold">Qty</th>
                <th scope="col" className="px-1.5 py-2 sm:px-2 text-right font-semibold">Price</th>
                <th scope="col" className="px-1.5 py-2 sm:px-2 text-right font-semibold">VAT</th>
                <th scope="col" className="px-3 py-2 sm:px-5 text-right font-semibold">Net</th>
              </tr>
            </thead>
            <tbody>
              {EXAMPLE_ITEMS.map((item) => (
                <tr key={item.description} className="border-t border-border-subtle">
                  <td className="px-3 py-2 sm:px-5">{item.description}</td>
                  <td className="px-1.5 py-2 sm:px-2 text-right tabular-nums">{item.qty}</td>
                  <td className="px-1.5 py-2 sm:px-2 text-right tabular-nums">{money(item.price)}</td>
                  <td className="px-1.5 py-2 sm:px-2 text-right tabular-nums">20%</td>
                  <td className="px-3 py-2 sm:px-5 text-right tabular-nums">
                    {money(item.qty * item.price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <dl className="border-t border-border-subtle px-5 py-4 tabular-nums">
            <div className="flex justify-between">
              <dt>Total before VAT</dt>
              <dd>{money(net)}</dd>
            </div>
            <div className="mt-1 flex justify-between">
              <dt>VAT at 20%</dt>
              <dd>{money(vat)}</dd>
            </div>
            <div className="mt-2 flex justify-between font-semibold text-foreground">
              <dt>Amount due</dt>
              <dd>{money(net + vat)}</dd>
            </div>
          </dl>
          <p className="border-t border-border-subtle px-5 py-4">
            Pay to: J Smith · Sort code 12-34-56 · Account 12345678
          </p>
        </div>
        <p className="mt-4 text-sm text-[var(--secondary-text)]">
          Jo is a sole trader using a business name, so she shows her own name
          and an address for legal documents. A limited company would show its
          full registered name instead.
        </p>

        <h2 className={h2Class}>Payment terms and late payment</h2>
        <p className="mt-3 text-[var(--body-text)]">
          If you have not agreed a payment date, GOV.UK says the customer must
          pay within 30 days of getting your invoice or the goods or service.
          If another business pays late, you can usually charge{" "}
          <a className={linkClass} href={GOV_LATE_INTEREST} rel="noopener noreferrer" target="_blank">
            statutory interest
          </a>{" "}
          of 8% plus the Bank of England base rate, plus a fixed sum of £40,
          £70 or £100 depending on the size of the debt. The{" "}
          <Link href={routes.calcLateInterest} className={linkClass}>
            late payment interest calculator
          </Link>{" "}
          works out both. See{" "}
          <a className={linkClass} href={GOV_PAYMENT_TERMS} rel="noopener noreferrer" target="_blank">
            GOV.UK payment obligations
          </a>{" "}
          for the details.
        </p>

        <p className="mt-12 text-sm text-[var(--secondary-text)]">
          Sources:{" "}
          <a className={linkClass} href={GOV_INVOICES} rel="noopener noreferrer" target="_blank">
            GOV.UK invoices: what they must include
          </a>
          ,{" "}
          <a className={linkClass} href={HMRC_VAT_NOTICE} rel="noopener noreferrer" target="_blank">
            HMRC VAT Notice 700
          </a>
          . Last updated: 30 December 2026. This is general guidance, not tax
          or legal advice.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={routes.createInvoice}
            className="inline-flex h-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-700)] px-5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)]"
          >
            Create an invoice with all of this
          </Link>
          <Link
            href={routes.templates}
            className="inline-flex h-11 items-center justify-center rounded-[var(--radius-md)] border border-border-subtle px-5 text-sm font-semibold text-foreground hover:bg-[var(--surface-muted)]"
          >
            Browse invoice templates
          </Link>
        </div>
      </article>
    </MarketingShell>
  );
}
