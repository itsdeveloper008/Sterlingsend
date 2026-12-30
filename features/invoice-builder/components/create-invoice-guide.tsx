import Link from "next/link";
import { routes } from "@/config/routes";
import { INVOICE_TEMPLATE_COUNT } from "@/pdf/templates/catalog";

const STEPS = [
  "Fill in your business and client details, then add each item with its quantity, price and VAT rate. Totals and VAT add up as you type.",
  `Pick one of ${INVOICE_TEMPLATE_COUNT} templates and a colour, and add your logo if you have one.`,
  "Download the PDF, print it, or share it straight to WhatsApp or email. Sign up only if you want to keep a history of your invoices.",
];

const FAQ = [
  {
    question: "Is the invoice generator free?",
    answer:
      "Yes. You can create, download and print as many invoices as you like without paying or creating an account.",
  },
  {
    question: "Do I need to be VAT registered to use it?",
    answer:
      "No. If you are not VAT registered, set the VAT rate on each item to 0% and leave the VAT number blank. Only VAT-registered businesses may charge VAT or show a VAT number.",
  },
  {
    question: "Where is my invoice stored?",
    answer:
      "Without an account, your draft stays in this browser on this device. If you sign up, invoices are saved to your account so you can find, edit and resend them later.",
  },
  {
    question: "Can I add my logo and bank details?",
    answer:
      "Yes. Upload a logo in the top corner of the invoice, and add your account name, bank, account number and sort code under Payment details.",
  },
];

const RELATED = [
  {
    href: routes.templates,
    label: "Invoice templates",
    text: `${INVOICE_TEMPLATE_COUNT} layouts for freelancers, sole traders and limited companies.`,
  },
  {
    href: routes.guideUkInvoice,
    label: "What must be on a UK invoice",
    text: "The checklist from GOV.UK, with the extra rules for VAT invoices.",
  },
  {
    href: routes.calcVat,
    label: "UK VAT calculator",
    text: "Add VAT to a price or work out how much VAT a total includes.",
  },
  {
    href: routes.calcLateInterest,
    label: "Late payment interest calculator",
    text: "Work out the statutory interest you can charge on an overdue invoice.",
  },
];

/** Server-rendered help under the builder: explains the tool and links out. */
export function CreateInvoiceGuide() {
  return (
    <section
      className="builder-guide no-print"
      aria-labelledby="builder-guide-heading"
    >
      <h2 id="builder-guide-heading" className="builder-guide-h2">
        How to create an invoice
      </h2>
      <ol className="builder-guide-steps">
        {STEPS.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      <h2 className="builder-guide-h2">VAT and non-VAT invoices</h2>
      <p>
        If you are VAT registered, your invoice must show your VAT number and,
        for each item, the price before VAT, the VAT rate and the VAT amount.
        Enter 20%, 5% or 0% on each line and the totals update for you.
      </p>
      <p>
        If you are not VAT registered, you must not charge VAT. Set every line
        to 0% and leave the VAT number empty. You only have to register once
        your VAT-taxable turnover goes over £90,000 in a 12-month period.
      </p>
      <p>
        Read{" "}
        <Link href={routes.guideUkInvoice}>what must be on a UK invoice</Link>{" "}
        for the full checklist, or use the{" "}
        <Link href={routes.calcVat}>VAT calculator</Link> to check a figure.
      </p>

      <h2 className="builder-guide-h2">Common questions</h2>
      <dl className="builder-guide-faq">
        {FAQ.map((item) => (
          <div key={item.question}>
            <dt>{item.question}</dt>
            <dd>{item.answer}</dd>
          </div>
        ))}
      </dl>

      <h2 className="builder-guide-h2">Related</h2>
      <ul className="builder-guide-related">
        {RELATED.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>{item.label}</Link>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
