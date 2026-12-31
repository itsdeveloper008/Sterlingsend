import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarketingShell } from "@/features/marketing/components/marketing-shell";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { JsonLd } from "@/components/seo/json-ld";
import {
  getTradeTemplatePage,
  TRADE_TEMPLATE_PAGES,
} from "@/features/templates/lib/trade-pages";

export const dynamicParams = false;

export function generateStaticParams() {
  return TRADE_TEMPLATE_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getTradeTemplatePage(slug);
  if (!page) return {};
  const path = `${routes.templates}/${page.slug}`;
  return {
    title: page.seoTitle,
    description: page.seoDescription,
    metadataBase: new URL(siteConfig.canonicalUrl),
    alternates: { canonical: path },
    openGraph: {
      title: page.seoTitle,
      description: page.seoDescription,
      url: `${siteConfig.canonicalUrl}${path}`,
      siteName: siteConfig.name,
      locale: "en_GB",
      type: "website",
    },
  };
}

const money = (n: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);

const linkClass = "underline underline-offset-2";
const h2Class = "mt-12 text-xl font-semibold text-foreground";

export default async function TradeTemplatePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = getTradeTemplatePage(slug);
  if (!page) notFound();

  const { example } = page;
  const net = example.items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const vat = example.items.reduce(
    (sum, item) => sum + (item.qty * item.price * item.vat) / 100,
    0,
  );
  const hasVat = vat > 0;
  const others = TRADE_TEMPLATE_PAGES.filter((p) => p.slug !== page.slug);
  const url = `${siteConfig.canonicalUrl}${routes.templates}/${page.slug}`;

  return (
    <MarketingShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.canonicalUrl },
            {
              "@type": "ListItem",
              position: 2,
              name: "Invoice templates",
              item: `${siteConfig.canonicalUrl}${routes.templates}`,
            },
            { "@type": "ListItem", position: 3, name: page.h1, item: url },
          ],
        }}
      />
      <article className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:py-24">
        <p className="text-sm text-[var(--secondary-text)]">
          <Link href={routes.templates} className={linkClass}>
            Invoice templates
          </Link>
          <span aria-hidden> / </span>
          {page.label}
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {page.h1}
        </h1>
        <p className="mt-4 text-base text-[var(--body-text)]">{page.intro}</p>
        <Link
          href={routes.createInvoice}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-700)] px-5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)]"
        >
          Fill in this template
        </Link>

        <h2 className={h2Class}>Example</h2>
        <div className="mt-5 overflow-hidden rounded-[var(--radius-lg)] border border-border-subtle bg-card text-sm text-[var(--body-text)]">
          <div className="p-5">
            {example.from.map((line, i) => (
              <p key={line} className={i === 0 ? "font-semibold text-foreground" : undefined}>
                {line}
              </p>
            ))}
          </div>
          <div className="border-t border-border-subtle px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--secondary-text)]">
              Billed to
            </p>
            <p>{example.to}</p>
            {example.reference ? (
              <p className="mt-1 text-[var(--secondary-text)]">
                Reference: {example.reference}
              </p>
            ) : null}
          </div>
          <div className="overflow-x-auto border-t border-border-subtle">
            <table className="w-full text-[13px] sm:text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-[var(--secondary-text)]">
                  <th scope="col" className="px-3 py-2 sm:px-5 font-semibold">Description</th>
                  <th scope="col" className="px-1.5 py-2 sm:px-2 text-right font-semibold">Qty</th>
                  <th scope="col" className="px-1.5 py-2 sm:px-2 text-right font-semibold">Price</th>
                  {hasVat ? (
                    <th scope="col" className="px-1.5 py-2 sm:px-2 text-right font-semibold">VAT</th>
                  ) : null}
                  <th scope="col" className="px-3 py-2 sm:px-5 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {example.items.map((item) => (
                  <tr key={item.description} className="border-t border-border-subtle">
                    <td className="px-3 py-2 sm:px-5">{item.description}</td>
                    <td className="px-1.5 py-2 sm:px-2 text-right tabular-nums">{item.qty}</td>
                    <td className="px-1.5 py-2 sm:px-2 text-right tabular-nums">{money(item.price)}</td>
                    {hasVat ? (
                      <td className="px-1.5 py-2 sm:px-2 text-right tabular-nums">{item.vat}%</td>
                    ) : null}
                    <td className="px-3 py-2 sm:px-5 text-right tabular-nums">
                      {money(item.qty * item.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <dl className="border-t border-border-subtle px-5 py-4 tabular-nums">
            {hasVat ? (
              <>
                <div className="flex justify-between">
                  <dt>Total before VAT</dt>
                  <dd>{money(net)}</dd>
                </div>
                <div className="mt-1 flex justify-between">
                  <dt>VAT</dt>
                  <dd>{money(vat)}</dd>
                </div>
              </>
            ) : null}
            <div className="mt-2 flex justify-between font-semibold text-foreground">
              <dt>Amount due</dt>
              <dd>{money(net + vat)}</dd>
            </div>
          </dl>
        </div>
        <p className="mt-3 text-sm text-[var(--secondary-text)]">{example.note}</p>

        <h2 className={h2Class}>What this invoice must show</h2>
        <ul className="mt-4 space-y-2">
          {page.mustShow.map((item) => (
            <li key={item} className="flex gap-2 text-[var(--body-text)]">
              <span aria-hidden className="text-[var(--brand-700)]">
                ✓
              </span>
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-[var(--secondary-text)]">
          Full checklist:{" "}
          <Link href={routes.guideUkInvoice} className={linkClass}>
            what must be on a UK invoice
          </Link>
          .
        </p>

        <h2 className={h2Class}>Tips</h2>
        <ul className="mt-4 list-disc space-y-3 pl-5 text-[var(--body-text)]">
          {page.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-[var(--secondary-text)]">
          Useful tools: the{" "}
          <Link href={routes.calcVat} className={linkClass}>
            VAT calculator
          </Link>{" "}
          and the{" "}
          <Link href={routes.calcLateInterest} className={linkClass}>
            late payment interest calculator
          </Link>
          .
        </p>

        <h2 className={h2Class}>Other invoice templates</h2>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          {others.map((other) => (
            <li key={other.slug}>
              <Link
                href={`${routes.templates}/${other.slug}`}
                className="font-medium text-[var(--brand-700)] underline-offset-2 hover:underline"
              >
                {other.h1}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href={routes.templates}
              className="font-medium text-[var(--brand-700)] underline-offset-2 hover:underline"
            >
              All template designs
            </Link>
          </li>
        </ul>

        <Link
          href={routes.createInvoice}
          className="mt-10 inline-flex h-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-700)] px-5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)]"
        >
          Create your invoice now
        </Link>
      </article>
    </MarketingShell>
  );
}
