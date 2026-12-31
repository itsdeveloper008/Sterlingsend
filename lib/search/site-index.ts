import { routes } from "@/config/routes";
import { PDF_TOOLS } from "@/features/pdf-tools/catalog";
import { TRADE_TEMPLATE_PAGES } from "@/features/templates/lib/trade-pages";

export type SiteSearchItem = {
  id: string;
  title: string;
  description: string;
  href: string;
  group: "Pages" | "Calculators and guides" | "PDF tools";
  /** Extra words people search for that are not in the title. */
  keywords?: string;
};

export function buildSiteSearchIndex(): SiteSearchItem[] {
  const pages: SiteSearchItem[] = [
    {
      id: "page-home",
      title: "Home",
      description: "Free invoice maker and PDF tools",
      href: routes.home,
      group: "Pages",
    },
    {
      id: "page-create",
      title: "Create invoice",
      description: "Build and download a PDF invoice",
      href: routes.createInvoice,
      group: "Pages",
    },
    {
      id: "page-templates",
      title: "Templates",
      description: "Invoice template gallery",
      href: routes.templates,
      group: "Pages",
    },
    {
      id: "page-tools",
      title: "PDF tools",
      description: "Merge, split, compress and more",
      href: routes.tools,
      group: "Pages",
    },
    {
      id: "page-about",
      title: "About",
      description: "Who makes SterlingSend",
      href: routes.about,
      group: "Pages",
    },
    {
      id: "page-privacy",
      title: "Privacy",
      description: "Privacy policy",
      href: routes.privacy,
      group: "Pages",
    },
    {
      id: "page-terms",
      title: "Terms",
      description: "Terms of service",
      href: routes.terms,
      group: "Pages",
    },
    {
      id: "page-cookies",
      title: "Cookies",
      description: "Cookie policy",
      href: routes.cookies,
      group: "Pages",
    },
  ];

  const help: SiteSearchItem[] = [
    {
      id: "calc-vat",
      title: "UK VAT calculator",
      description: "Add or remove VAT at 20%, 5% or 0%",
      href: routes.calcVat,
      group: "Calculators and guides",
      keywords: "vat calculator tax net gross",
    },
    {
      id: "calc-late-interest",
      title: "Late payment interest calculator",
      description: "Statutory interest and compensation on an overdue invoice",
      href: routes.calcLateInterest,
      group: "Calculators and guides",
      keywords: "late payment calculator overdue interest compensation",
    },
    {
      id: "guide-uk-invoice",
      title: "What must be on a UK invoice",
      description: "Guide to the details HMRC expects on an invoice",
      href: routes.guideUkInvoice,
      group: "Calculators and guides",
      keywords: "guide vat invoice rules hmrc requirements",
    },
    ...TRADE_TEMPLATE_PAGES.map((page) => ({
      id: `template-${page.slug}`,
      title: page.h1,
      description: page.seoDescription,
      href: `${routes.templates}/${page.slug}`,
      group: "Calculators and guides" as const,
      keywords: `template ${page.label}`,
    })),
  ];

  const tools: SiteSearchItem[] = PDF_TOOLS.map((tool) => ({
    id: `tool-${tool.slug}`,
    title: tool.title,
    description: tool.description,
    href: routes.tool(tool.slug),
    group: "PDF tools",
  }));

  return [...pages, ...help, ...tools];
}

export function filterSiteSearch(
  items: SiteSearchItem[],
  query: string,
): SiteSearchItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items.slice(0, 24);
  return items
    .filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        Boolean(item.keywords?.includes(q)),
    )
    .slice(0, 40);
}
