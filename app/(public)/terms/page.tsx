import type { Metadata } from "next";
import Link from "next/link";
import { MarketingShell } from "@/features/marketing/components/marketing-shell";
import { siteConfig } from "@/config/site";
import { routes } from "@/config/routes";
import { pageSocialMetadata } from "@/lib/seo/open-graph";

const title = "Terms of Service";
const description =
  "Terms for using SterlingSend's invoice generator and PDF tools, covering guest use, accounts and acceptable use. Questions? Contact info@sterlingsend.com.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/terms" },
  ...pageSocialMetadata({ path: "/terms", title, description }),
};

export default function TermsPage() {
  return (
    <MarketingShell showScrollProgress>
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 print:py-8 lg:py-24">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-3 text-sm text-[var(--secondary-text)]">
          Last updated: 31 December 2026
        </p>
        <div className="mt-10 space-y-6 text-[var(--body-text)]">
          <p>
            These terms apply to your use of {siteConfig.name}, a service
            provided by Onixs AI Limited (&ldquo;we&rdquo;, &ldquo;us&rdquo;),
            a company registered in England and Wales with company number
            14529955, whose registered office is at 85 Great Portland Street,
            First Floor, London, W1W 7LT. They cover the invoice builder, PDF
            tools, calculators, guides and optional accounts. By using the
            service you agree to them. If you do not agree, please do not use
            the service.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            1. The service
          </h2>
          <p>
            {siteConfig.name} lets you create invoices, download them as PDFs
            and work with PDF files. You can use most features as a guest. An
            account lets you save invoice history, business details and
            branding. The service is currently free. We may add, change or
            remove features at any time, and will give reasonable notice before
            removing anything that holds your saved data.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            2. Who can use it
          </h2>
          <p>
            You must be at least 18 and able to enter a binding contract. If you
            use {siteConfig.name} for a business, you confirm you are
            authorised to accept these terms on its behalf.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            3. Your account
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Give accurate details and keep them up to date.</li>
            <li>
              Keep your password safe. You are responsible for activity under
              your login. Tell us straight away at {siteConfig.supportEmail} if
              you think someone else has accessed it.
            </li>
            <li>
              Google sign-in is provided through Firebase Authentication and is
              also subject to Google&apos;s terms.
            </li>
            <li>
              You can ask us to close your account at any time by emailing{" "}
              {siteConfig.supportEmail}.
            </li>
          </ul>

          <h2 className="text-lg font-semibold text-foreground">
            4. Your content
          </h2>
          <p>
            You own the invoices, business details, logos and files you create
            or process (&ldquo;your content&rdquo;). You give us a limited
            licence to store, process and display your content only as needed to
            run the service for you. You confirm you have the right to use
            everything you put into {siteConfig.name}, including your
            clients&apos; details.
          </p>
          <p>
            Guest drafts are stored only in your browser. Clearing your browser
            data, switching device or using private browsing can lose them. We
            cannot recover guest data. Keep your own copies of anything
            important, including saved invoices.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            5. Invoices, tax and accuracy
          </h2>
          <p>
            You are responsible for the content of every invoice you issue,
            including VAT numbers, rates, totals and meeting HMRC and other legal
            requirements. Templates, calculators (such as VAT and late payment
            interest) and guides are general information, not legal, tax or
            accounting advice. Check with a qualified adviser if you are unsure.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            6. Acceptable use
          </h2>
          <p>You must not use {siteConfig.name} to:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              create fake, fraudulent or misleading invoices or documents;
            </li>
            <li>break any law or infringe anyone else&apos;s rights;</li>
            <li>upload malware or content you have no right to process;</li>
            <li>
              access accounts or data that are not yours, or probe, scan or
              test the security of the service;
            </li>
            <li>
              overload the service, get around rate limits, or scrape or
              automate access without our permission;
            </li>
            <li>copy, resell or rebrand the service.</li>
          </ul>
          <p>
            Guest PDF generation is limited per hour to keep the service fair.
            We may suspend or close accounts that break these rules.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            7. Third-party services
          </h2>
          <p>
            Some features rely on other providers, for example the Translate PDF
            tool uses the MyMemory translation service. Their availability and
            accuracy are outside our control. Machine translation and OCR
            results may contain errors.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            8. Our intellectual property
          </h2>
          <p>
            The {siteConfig.name} name, logo, design, templates and code belong
            to Onixs AI Limited or its licensors. You may use invoices made with our templates
            freely for your business, but you may not copy the service itself.
          </p>

          <h2 className="text-lg font-semibold text-foreground">9. Payments</h2>
          <p>
            Online payments are not currently offered. If we introduce paid
            features, the price and terms will be shown clearly before you pay.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            10. Availability
          </h2>
          <p>
            We aim to keep {siteConfig.name} running smoothly but provide it
            &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. It may be
            interrupted for maintenance, updates or reasons outside our control,
            and we do not promise it will be error-free.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            11. Our liability
          </h2>
          <p>
            Nothing in these terms limits liability for death or personal injury
            caused by negligence, fraud, or anything else that cannot be limited
            by law. If you are a consumer, you keep your statutory rights.
          </p>
          <p>
            Subject to that, we are not liable for loss of profit, revenue,
            business, data or goodwill, or for indirect or consequential loss,
            including losses from errors in invoices you issue, unpaid invoices,
            or lost guest drafts. Because the service is free, our total
            liability to you for any claim is limited to £100.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            12. Ending your use
          </h2>
          <p>
            You can stop using {siteConfig.name} at any time. We may suspend or
            end your access if you seriously or repeatedly break these terms, or
            if we stop offering the service. Where reasonable we will give
            notice and a chance to export your saved invoices first.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            13. Privacy
          </h2>
          <p>
            Our{" "}
            <Link className="underline" href={routes.privacy}>
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link className="underline" href={routes.cookies}>
              Cookie Policy
            </Link>{" "}
            explain how we handle personal data.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            14. Changes to these terms
          </h2>
          <p>
            We may update these terms. We will change the date at the top and,
            for significant changes, tell signed-in users before they take
            effect. Continuing to use the service after that means you accept
            the updated terms.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            15. Governing law
          </h2>
          <p>
            These terms are governed by the law of England and Wales, and the
            courts of England and Wales have jurisdiction. If you are a consumer
            living in Scotland or Northern Ireland, you may also bring
            proceedings in your local courts.
          </p>

          <h2 className="text-lg font-semibold text-foreground">16. Contact</h2>
          <p>
            Questions about these terms:{" "}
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
