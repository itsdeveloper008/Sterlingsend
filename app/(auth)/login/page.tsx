import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth";
import { pageSocialMetadata } from "@/lib/seo/open-graph";

const title = "Log in";
const description =
  "Log in to SterlingSend to keep your invoice history, saved PDF files and business details. Creating invoices and using the PDF tools stays free without one.";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title,
  description,
  alternates: { canonical: "/login" },
  ...pageSocialMetadata({ path: "/login", title, description }),
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-sm text-muted-foreground">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
