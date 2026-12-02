import type { Metadata } from "next";
import Link from "next/link";
import { MarketingShell } from "@/features/marketing/components/marketing-shell";
import { CookieSettingsButton } from "@/components/shell/cookie-settings-button";
import { siteConfig } from "@/config/site";
import { routes } from "@/config/routes";
import { pageSocialMetadata } from "@/lib/seo/open-graph";

const title = "Cookie Policy";
const description =
  "How SterlingSend uses cookies and browser storage: the __session login cookie, ss_* settings in your browser, and optional UTM capture only after you consent.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/cookies" },
  ...pageSocialMetadata({ path: "/cookies", title, description }),
};

const cookies = [
  {
    name: "__session",
    purpose: "Keeps you signed in. HTTP-only and secure.",
    duration: "5 days",
  },
  {
    name: "ss_auth",
    purpose:
      "Remembers that you are signed in so the page shows the right layout straight away. Holds no personal data.",
    duration: "30 days",
  },
];

const essentialStorage = [
  { name: "ss_consent", purpose: "Your cookie choice and when you made it.", duration: "1 year" },
  { name: "theme", purpose: "Light or dark mode.", duration: "Until cleared" },
  {
    name: "ss_guest_invoice, ss_guest_invoice_draft, ss_invoice_builder, ss_invoice_builder_owner",
    purpose: "Invoice drafts in the builder, so you do not lose work.",
    duration: "Until cleared or saved",
  },
  {
    name: "ss_onboarding_draft, ss_guest_onboarding_seed",
    purpose: "Progress through business setup.",
    duration: "Until finished or cleared",
  },
  {
    name: "ss_pending_invoice, ss_pending_invoice_return",
    purpose: "Holds an invoice while you sign in so it can be saved to your account.",
    duration: "Until saved",
  },
  {
    name: "ss_guest_pdf_rate",
    purpose: "Counts guest PDF downloads to apply the hourly limit.",
    duration: "1 hour rolling",
  },
  {
    name: "ss_template, ss_accent",
    purpose: "Invoice template and accent colour for this visit.",
    duration: "Browser session",
  },
  {
    name: "ss_profile_ok, ss_loader_seen",
    purpose: "Skips repeat profile checks and the loading screen during a visit.",
    duration: "Browser session",
  },
];

const analyticsStorage = [
  {
    name: "ss_utm",
    purpose:
      "UTM parameters from the link you arrived on, attached to your account if you sign up.",
    duration: "Browser session",
  },
];

function StorageTable({
  rows,
}: {
  rows: { name: string; purpose: string; duration: string }[];
}) {
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/50 text-foreground">
          <tr>
            <th className="px-3 py-2 font-semibold">Name</th>
            <th className="px-3 py-2 font-semibold">Purpose</th>
            <th className="px-3 py-2 font-semibold">Lasts</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className="border-t border-border align-top">
              <td className="px-3 py-2">
                <code className="break-words">{row.name}</code>
              </td>
              <td className="px-3 py-2">{row.purpose}</td>
              <td className="px-3 py-2 whitespace-nowrap">{row.duration}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function CookiesPage() {
  return (
    <MarketingShell showScrollProgress>
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 print:py-8 lg:py-24">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Cookie Policy
        </h1>
        <p className="mt-3 text-sm text-[var(--secondary-text)]">
          Last updated: 31 October 2026
        </p>
        <div className="mt-10 space-y-6 text-[var(--body-text)]">
          <p>
            This policy explains the cookies and similar browser storage
            (localStorage and sessionStorage) {siteConfig.name} uses, and how
            you can control them. It follows the Privacy and Electronic
            Communications Regulations (PECR) and UK GDPR.
          </p>
          <p>
            We keep this short list on purpose. We do not use advertising
            cookies, and we do not load third-party analytics or tracking
            scripts such as Google Analytics or Meta Pixel.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            Strictly necessary cookies
          </h2>
          <p>
            These make sign-in work. They are set only when you sign in, and the
            law does not require consent for them.
          </p>
          <StorageTable rows={cookies} />

          <h2 className="text-lg font-semibold text-foreground">
            Essential browser storage
          </h2>
          <p>
            These keys stay on your device and are not sent to us. They remember
            your settings and stop you losing invoice drafts. Items marked
            &ldquo;browser session&rdquo; are deleted when you close the tab.
          </p>
          <StorageTable rows={essentialStorage} />

          <h2 className="text-lg font-semibold text-foreground">
            Analytics (optional)
          </h2>
          <p>
            Set only if you choose <strong>Accept</strong> in the cookie banner.
            If you reject, nothing in this group is stored.
          </p>
          <StorageTable rows={analyticsStorage} />

          <h2 className="text-lg font-semibold text-foreground">
            Third-party requests
          </h2>
          <p>
            Some PDF tools load fonts, OCR language data and PDF libraries from
            jsDelivr and unpkg, and Translate PDF calls the MyMemory translation
            service. These requests share your IP address with those providers
            but {siteConfig.name} does not set cookies for them. Google may set
            its own cookies if you choose to sign in with Google.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            Changing your choice
          </h2>
          <p>
            You can change your analytics choice at any time. We also ask again
            after a year.
          </p>
          <CookieSettingsButton className="rounded-md border border-border px-3 py-2 text-foreground" />
          <p>
            You can also delete cookies and site data in your browser settings.
            Blocking strictly necessary cookies will stop sign-in working, and
            clearing storage will remove guest invoice drafts.
          </p>

          <h2 className="text-lg font-semibold text-foreground">More</h2>
          <p>
            See our{" "}
            <Link className="underline" href={routes.privacy}>
              Privacy Policy
            </Link>{" "}
            for how we handle personal data. Questions:{" "}
            <a className="underline" href={`mailto:${siteConfig.supportEmail}`}>
              {siteConfig.supportEmail}
            </a>
            .
          </p>
        </div>
      </article>
    </MarketingShell>
  );
}
