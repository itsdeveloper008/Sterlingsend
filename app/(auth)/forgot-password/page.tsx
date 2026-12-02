import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/features/auth";
import { pageSocialMetadata } from "@/lib/seo/open-graph";

const title = "Reset your password";
const description =
  "Forgot your SterlingSend password? Enter the email you signed up with and we will send you a secure link to reset it and get back to your saved invoices.";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title,
  description,
  alternates: { canonical: "/forgot-password" },
  ...pageSocialMetadata({ path: "/forgot-password", title, description }),
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
