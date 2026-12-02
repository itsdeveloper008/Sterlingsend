import type { Metadata } from "next";
import { Suspense } from "react";
import { SignupForm } from "@/features/auth";
import { pageSocialMetadata } from "@/lib/seo/open-graph";

const title = "Create your account";
const description =
  "Create a free SterlingSend account to save invoices, keep PDF tool files in your history and store your business details. Sign up with email or Google.";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title,
  description,
  alternates: { canonical: "/signup" },
  ...pageSocialMetadata({ path: "/signup", title, description }),
};

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="text-sm text-muted-foreground">Loading…</div>
      }
    >
      <SignupForm />
    </Suspense>
  );
}
