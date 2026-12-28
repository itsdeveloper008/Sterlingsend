import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/features/auth";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Choose a new password",
  description: "Set a new password for your SterlingSend account.",
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="text-sm text-muted-foreground">Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
