import type { Metadata } from "next";
import Link from "next/link";
import { MarketingShell } from "@/features/marketing/components/marketing-shell";
import { siteConfig } from "@/config/site";
import { routes } from "@/config/routes";
import { pageSocialMetadata } from "@/lib/seo/open-graph";

const title = "Privacy Policy";
const description =
  "How SterlingSend uses Firebase Authentication and Firestore, browser storage, and your rights under UK GDPR. Contact info@sterlingsend.com.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  ...pageSocialMetadata({ path: "/privacy", title, description }),
};

export default function PrivacyPage() {
  return (
    <MarketingShell showScrollProgress>
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 print:py-8 lg:py-24">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-[var(--secondary-text)]">
          Last updated: 31 December 2026
        </p>
        <div className="mt-10 space-y-6 text-[var(--body-text)]">
          <p>
            This policy explains what personal data {siteConfig.name} collects
            when you use our website and tools, why we use it, who we share it
            with and the rights you have under the UK General Data Protection
            Regulation (UK GDPR) and the Data Protection Act 2018.{" "}
            {siteConfig.name} is provided by Onixs AI Limited (&ldquo;we&rdquo;,
            &ldquo;us&rdquo;), registered in England and Wales with company
            number 14529955, registered office 85 Great Portland Street, First
            Floor, London, W1W 7LT. Onixs AI Limited is the controller of the
            personal data described here.
          </p>
          <p>
            Contact us about anything in this policy at{" "}
            <a className="underline" href={`mailto:${siteConfig.supportEmail}`}>
              {siteConfig.supportEmail}
            </a>
            .
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            The short version
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              You can build invoices and use most PDF tools without an account.
              Guest invoices and files stay in your browser.
            </li>
            <li>
              If you sign up, we store your account, business details and saved
              invoices so you can come back to them.
            </li>
            <li>We do not sell your data and we do not run advertising.</li>
            <li>We do not load third-party analytics or tracking scripts.</li>
          </ul>

          <h2 className="text-lg font-semibold text-foreground">
            Data we collect
          </h2>
          <h3 className="font-semibold text-foreground">Account data</h3>
          <p>
            When you create an account we collect your email address and a
            password (stored as a hash by Firebase Authentication, never in
            readable form). If you sign in with Google we receive your name,
            email address and profile picture from Google. We also record when
            your account was created and when you last signed in.
          </p>
          <h3 className="font-semibold text-foreground">
            Business and invoice data
          </h3>
          <p>
            When you are signed in, we store what you choose to save: your
            business name, address, VAT number, bank details for payment
            instructions, logo, invoice template and colour preferences, and the
            invoices you create, including your clients&apos; names, addresses,
            email addresses and line items. You are responsible for having the
            right to share your clients&apos; details with us for invoicing.
          </p>
          <h3 className="font-semibold text-foreground">
            Data stored in your browser
          </h3>
          <p>
            Guest invoice drafts, theme, template choice, onboarding progress and
            guest PDF limits are kept in your browser&apos;s localStorage or
            sessionStorage under keys starting <code>ss_</code>. This data stays
            on your device unless you sign in and save an invoice. Our{" "}
            <Link className="underline" href={routes.cookies}>
              Cookie Policy
            </Link>{" "}
            lists every cookie and storage key.
          </p>
          <h3 className="font-semibold text-foreground">Files you process</h3>
          <p>
            Our PDF tools (merge, split, compress, convert, OCR and the rest) run
            in your browser. The files you pick are not uploaded to our servers.
            Two exceptions:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>Translate PDF</strong> sends the text extracted from your
              file to the MyMemory translation service (Translated srl, Italy)
              to get the translation back. Do not use it for confidential
              documents.
            </li>
            <li>
              <strong>OCR</strong> and some conversion tools download language
              data, fonts and PDF libraries from public content delivery networks
              (jsDelivr and unpkg). Those providers see your IP address and the
              file requested, but not your documents.
            </li>
          </ul>
          <h3 className="font-semibold text-foreground">Sign-up attribution</h3>
          <p>
            Only if you accept analytics in the cookie banner, we keep the UTM
            parameters from the link you arrived on (for example{" "}
            <code>utm_source=newsletter</code>) for that visit and save them with
            your account if you sign up. This tells us which campaigns bring
            people in.
          </p>
          <h3 className="font-semibold text-foreground">Technical data</h3>
          <p>
            Our hosting provider records standard server logs, such as IP
            address, browser type, pages requested and timestamps, to deliver
            the site and protect it from abuse.
          </p>
          <h3 className="font-semibold text-foreground">Emails with us</h3>
          <p>
            If you email us, we keep the message and your contact details to
            answer you.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            Why we use it and our lawful basis
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>Contract:</strong> to create and run your account, save
              your invoices and business details, and send password reset
              emails.
            </li>
            <li>
              <strong>Legitimate interests:</strong> to keep the service secure,
              prevent abuse (including guest rate limits), fix faults, answer
              support requests and understand how the product is used in
              aggregate.
            </li>
            <li>
              <strong>Consent:</strong> to keep UTM attribution data. You can
              withdraw consent at any time from Cookie settings in the footer.
            </li>
            <li>
              <strong>Legal obligation:</strong> where we must keep or disclose
              data by law.
            </li>
          </ul>

          <h2 className="text-lg font-semibold text-foreground">
            Who we share it with
          </h2>
          <p>
            We use these service providers to run {siteConfig.name}. They
            process data on our instructions under data processing terms:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>
                Google (Firebase Authentication and Cloud Firestore)
              </strong>{" "}
              for sign-in and storing account and invoice data.
            </li>
            <li>
              <strong>Vercel</strong> for hosting the website and server
              functions.
            </li>
            <li>
              <strong>Translated srl (MyMemory)</strong> for the Translate PDF
              tool, only when you use it.
            </li>
            <li>
              <strong>jsDelivr and unpkg</strong> for delivering fonts and
              libraries used by some PDF tools.
            </li>
          </ul>
          <p>
            We may also disclose data if required by law, to protect our rights
            or users&apos; safety, or as part of a sale or reorganisation of the
            business. We never sell personal data.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            International transfers
          </h2>
          <p>
            Some providers above process data outside the UK, including in the
            United States and the European Economic Area. Where that happens we
            rely on UK adequacy regulations, the UK Extension to the EU-US Data
            Privacy Framework or the UK International Data Transfer Addendum to
            protect it.
          </p>

          <h2 className="text-lg font-semibold text-foreground">Payments</h2>
          <p>
            Online payments are not currently offered, so we do not collect card
            details. If we add payments later, a payment provider will handle
            card data and we will update this policy first.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            How long we keep it
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Account, business and invoice data: until you delete it or ask us
              to delete your account. We remove it within 30 days of a deletion
              request.
            </li>
            <li>
              Browser storage: until you clear it, sign out or it expires (see
              the Cookie Policy).
            </li>
            <li>Support emails: up to 2 years after the conversation ends.</li>
            <li>
              Server logs: kept by our host for a short period, typically days.
            </li>
          </ul>
          <p>
            There is no self-serve account deletion yet. Email{" "}
            {siteConfig.supportEmail} from the address on your account to
            request it.
          </p>

          <h2 className="text-lg font-semibold text-foreground">Security</h2>
          <p>
            Data is encrypted in transit (HTTPS) and at rest by our providers.
            Access rules mean each user can only read their own saved records,
            and our sign-in cookie is HTTP-only and secure. No system is
            perfectly secure, so please use a strong, unique password.
          </p>

          <h2 className="text-lg font-semibold text-foreground">Your rights</h2>
          <p>Under UK GDPR you have the right to:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>access the personal data we hold about you;</li>
            <li>have inaccurate data corrected;</li>
            <li>have your data deleted;</li>
            <li>restrict or object to how we use it;</li>
            <li>receive your data in a portable format;</li>
            <li>withdraw consent at any time where we rely on it.</li>
          </ul>
          <p>
            Email {siteConfig.supportEmail} to use any of these rights. We will
            reply within one month. If you are unhappy with how we handle your
            data you can complain to the Information Commissioner&apos;s Office
            at{" "}
            <a
              className="underline"
              href="https://ico.org.uk/make-a-complaint/"
              rel="noopener noreferrer"
              target="_blank"
            >
              ico.org.uk
            </a>{" "}
            or on 0303 123 1113, though we would appreciate the chance to sort it
            out first.
          </p>

          <h2 className="text-lg font-semibold text-foreground">Children</h2>
          <p>
            {siteConfig.name} is a business tool and is not intended for anyone
            under 18. We do not knowingly collect data from children.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            Changes to this policy
          </h2>
          <p>
            We will update the date at the top when this policy changes. If a
            change significantly affects how we use your data, we will tell
            signed-in users by email or in the app before it takes effect.
          </p>
        </div>
      </article>
    </MarketingShell>
  );
}
