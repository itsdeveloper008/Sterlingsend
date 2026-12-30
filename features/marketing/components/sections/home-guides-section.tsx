import Link from "next/link";
import { Calculator, ListChecks, Percent, type LucideIcon } from "lucide-react";
import { routes } from "@/config/routes";

const GUIDES: {
  href: string;
  title: string;
  text: string;
  Icon: LucideIcon;
}[] = [
  {
    href: routes.guideUkInvoice,
    title: "What a UK invoice must include",
    text: "The GOV.UK checklist, plus the extra rules for VAT invoices.",
    Icon: ListChecks,
  },
  {
    href: routes.calcVat,
    title: "UK VAT calculator",
    text: "Add VAT to a price or take it off a total at 20%, 5% or 0%.",
    Icon: Percent,
  },
  {
    href: routes.calcLateInterest,
    title: "Late payment interest calculator",
    text: "Work out the statutory interest and compensation on a late invoice.",
    Icon: Calculator,
  },
];

/** Server-rendered: plain links so crawlers reach the guide and calculators. */
export function HomeGuidesSection() {
  return (
    <section
      className="ss-section bg-white px-4 sm:px-6"
      style={{ borderBottom: "1px solid var(--border-decorative)" }}
    >
      <div className="bonsai-container">
        <h2 className="type-h2 mt-6">Guides and calculators</h2>
        <p className="ss-measure mt-6 text-[17px] leading-[1.7] text-[var(--secondary-text)]">
          Get the details right before you send an invoice.
        </p>
        <ul
          className="mt-10 grid overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#E2E8F0] md:grid-cols-3"
          style={{ gap: "1px" }}
        >
          {GUIDES.map(({ href, title, text, Icon }) => (
            <li key={href} className="bg-white">
              <Link
                href={href}
                className="group flex h-full flex-col gap-2 bg-white p-6 transition-colors hover:bg-[#F7FAFA] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--brand-700)]"
              >
                <span className="flex items-center gap-2.5 text-[17px] font-semibold text-[var(--ink)]">
                  <Icon
                    className="h-[18px] w-[18px] text-[var(--brand-700)]"
                    aria-hidden
                    strokeWidth={1.75}
                  />
                  {title}
                </span>
                <span className="text-[15px] leading-snug text-[var(--secondary-text)]">
                  {text}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
