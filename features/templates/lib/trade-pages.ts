export type TradeLineItem = {
  description: string;
  qty: number;
  price: number;
  /** VAT rate in percent. */
  vat: number;
};

export type TradeTemplatePage = {
  slug: string;
  /** Search title; the "| SterlingSend" suffix comes from the root layout. */
  seoTitle: string;
  seoDescription: string;
  h1: string;
  /** Short label for link lists. */
  label: string;
  intro: string;
  example: {
    from: string[];
    to: string;
    reference?: string;
    items: TradeLineItem[];
    note: string;
  };
  mustShow: string[];
  tips: string[];
};

export const TRADE_TEMPLATE_PAGES: TradeTemplatePage[] = [
  {
    slug: "sole-trader-invoice-template",
    seoTitle: "Sole Trader Invoice Template, Free (UK)",
    seoDescription:
      "Free sole trader invoice template for the UK. Shows your name and trading name, the supply date and payment details. Fill it in and download a PDF, no sign-up.",
    h1: "Sole trader invoice template",
    label: "Sole trader",
    intro:
      "As a sole trader, you and your business are legally the same person, so your invoice has to show your own name as well as any trading name. This template is set up for that, with an example from a plumber who is not VAT registered.",
    example: {
      from: [
        "Sam Patel, trading as Patel Plumbing",
        "22 Mill Lane, Leeds LS6 2AB",
        "sam@patelplumbing.example · 07700 900123",
      ],
      to: "Mrs J Clarke, 9 Park View, Leeds LS8 1QT",
      items: [
        { description: "Call-out charge", qty: 1, price: 40, vat: 0 },
        { description: "Labour: replace kitchen mixer tap (hours)", qty: 1.5, price: 55, vat: 0 },
        { description: "Mixer tap (part)", qty: 1, price: 62, vat: 0 },
      ],
      note: "Not VAT registered, so no VAT is charged and no VAT number is shown.",
    },
    mustShow: [
      "Your own name, and your trading name if you use one",
      "An address where legal documents can reach you, if you use a trading name",
      "Your contact details, and the customer's name and address",
      "A unique invoice number, the invoice date and the date of the work",
      "What you did or supplied, and the total owed",
    ],
    tips: [
      "Number invoices in one unbroken sequence, such as INV-001, INV-002, so each is unique and easy to find.",
      "Split labour and parts into separate lines. Customers query fewer bills when they can see what each part cost.",
      "Keep a copy of every invoice. HMRC asks sole traders to keep records for at least 5 years after the 31 January Self Assessment deadline for that tax year.",
      "If your VAT-taxable turnover goes over £90,000 in 12 months you must register for VAT, and your invoices will then need VAT details.",
    ],
  },
  {
    slug: "freelancer-invoice-template",
    seoTitle: "Freelance Invoice Template, Free (UK)",
    seoDescription:
      "Free freelance invoice template for UK designers, writers and developers. Bill fixed fees, hours or day rates, add your payment terms and download a PDF.",
    h1: "Freelance invoice template",
    label: "Freelancer",
    intro:
      "Freelance work is usually billed as a fixed fee, by the hour or by the day, often in stages. This template shows a designer billing a client for an agreed project, with each piece of work on its own line so the client can match it to the quote.",
    example: {
      from: [
        "Ellie Moore Design",
        "Flat 3, 41 Bold Street, Liverpool L1 4DN",
        "hello@elliemoore.example",
      ],
      to: "Brightside Cafe Ltd, 12 Water Street, Liverpool L2 0RG",
      reference: "Quote Q-118 · Stage 2 of 2",
      items: [
        { description: "Logo design (fixed fee, as quoted)", qty: 1, price: 600, vat: 0 },
        { description: "Menu and signage layouts", qty: 1, price: 350, vat: 0 },
        { description: "Extra revisions (hours)", qty: 3, price: 45, vat: 0 },
      ],
      note: "Ellie is not VAT registered. If she were, each line would show 20% VAT and her VAT number.",
    },
    mustShow: [
      "Your name or business name, address and contact details",
      "The client's company name and address",
      "A unique invoice number, the invoice date and when the work was delivered",
      "What you are charging for, and the total owed",
    ],
    tips: [
      "Quote the client's purchase order or your quote number. Many finance teams cannot pay an invoice without one.",
      "Invoice in stages on longer projects, for example a deposit up front and the balance on delivery.",
      "State your payment terms, such as 14 days. If you agree none, the law allows the client 30 days.",
      "If a business client pays late, you can usually charge statutory interest of 8% plus the Bank of England base rate, plus a fixed £40 to £100.",
    ],
  },
  {
    slug: "contractor-invoice-template",
    seoTitle: "Contractor Invoice Template with VAT, Free",
    seoDescription:
      "Free contractor invoice template for UK limited companies. Bill a day rate with timesheet and PO references, add 20% VAT and download a PDF, no sign-up.",
    h1: "Contractor invoice template",
    label: "Contractor",
    intro:
      "Contractors who work through their own limited company usually bill a day rate against a timesheet and a purchase order. This example shows a VAT-registered IT contractor invoicing a client for a month of work.",
    example: {
      from: [
        "Northgate Consulting Ltd",
        "Unit 4, 10 Station Road, Reading RG1 1JX",
        "accounts@northgate.example · VAT no. GB987654321",
      ],
      to: "Halden Systems plc, 1 Market Square, Reading RG1 2DE",
      reference: "PO 45021 · Timesheet March 2026",
      items: [
        { description: "Software development, day rate (days)", qty: 19, price: 450, vat: 20 },
        { description: "On-site travel, as agreed", qty: 1, price: 120, vat: 20 },
      ],
      note: "A VAT invoice: each line shows its VAT rate, and the totals split out the VAT.",
    },
    mustShow: [
      "Your full company name exactly as it appears on your certificate of incorporation",
      "Your VAT number, and the price before VAT and VAT rate for each line",
      "The client's company name and address",
      "A unique invoice number, the invoice date and the period worked",
      "The total before VAT, the VAT and the amount due",
    ],
    tips: [
      "Put the PO number and timesheet period on every invoice. Agencies and large clients often reject invoices without them.",
      "You do not have to name your directors, but if you name one you must name them all.",
      "Bill expenses on separate lines and only charge what your contract allows.",
      "In construction, the Construction Industry Scheme has its own rules, including deductions and, for some services, the VAT domestic reverse charge. Check HMRC's CIS guidance before using this template.",
    ],
  },
  {
    slug: "non-vat-invoice-template",
    seoTitle: "Non-VAT Invoice Template, Free (UK)",
    seoDescription:
      "Free invoice template for UK businesses that are not VAT registered. No VAT lines or VAT number, just what the law asks for. Download a PDF, no sign-up.",
    h1: "Invoice template for businesses not registered for VAT",
    label: "Not VAT registered",
    intro:
      "Most small UK businesses are not VAT registered. Their invoices must not charge VAT or show a VAT number, but they still need the basics the law asks for. This example is from a pet care business billing a regular customer.",
    example: {
      from: [
        "Happy Paws Pet Care",
        "Run by Chris Evans, 5 Church Road, Norwich NR2 3AA",
        "chris@happypaws.example · 07700 900456",
      ],
      to: "Mr D Okafor, 18 Elm Grove, Norwich NR3 4PL",
      items: [
        { description: "Dog walking, 1 hour (walks)", qty: 10, price: 15, vat: 0 },
        { description: "Home pet sitting (days)", qty: 2, price: 35, vat: 0 },
      ],
      note: "No VAT is charged. Some businesses add a line such as \"Not VAT registered\" to save customers asking.",
    },
    mustShow: [
      "Your name or business name, address and contact details",
      "The customer's name and address",
      "A unique invoice number, the invoice date and the date of the service",
      "What you are charging for, and the total owed",
    ],
    tips: [
      "Do not add VAT or show a VAT number. Only VAT-registered businesses can charge VAT.",
      "Set every line to 0% VAT in the editor so the totals show no VAT.",
      "Keep an eye on your turnover. Once VAT-taxable sales go over £90,000 in any 12-month period, you must register.",
      "If customers pay by bank transfer, put your account name, sort code and account number on the invoice.",
    ],
  },
];

export function getTradeTemplatePage(slug: string) {
  return TRADE_TEMPLATE_PAGES.find((page) => page.slug === slug);
}
