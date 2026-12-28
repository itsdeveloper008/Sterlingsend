"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FirebaseError } from "firebase/app";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import {
  FloatingLabelField,
  FormStatus,
} from "@/components/ui/form-field";
import { routes } from "@/config/routes";
import { checkPasswordResetCode, setNewPassword } from "@/firebase/auth";
import { getAuthErrorMessage } from "@/features/auth/lib/auth-errors";
import { PageDescription, PageTitle } from "@/components/design-system/typography";

const FIREBASE_ACTION_URL = "https://sterlingsend.firebaseapp.com/__/auth/action";

type LinkState =
  | { kind: "checking" }
  | { kind: "valid"; email: string }
  | { kind: "invalid"; message: string };

function linkErrorMessage(error: unknown) {
  const code = error instanceof FirebaseError ? error.code : "";
  if (code === "auth/expired-action-code") {
    return "This reset link has expired. Ask for a new one below.";
  }
  if (code === "auth/invalid-action-code") {
    return "This reset link has already been used or isn't valid. Ask for a new one below.";
  }
  if (code === "auth/user-disabled") return "This account has been disabled.";
  if (code === "auth/user-not-found") return "This account no longer exists.";
  return getAuthErrorMessage(error, "We couldn't check this reset link. Try again.");
}

/** Our own page for the link in the reset email, replacing Firebase's default one. */
export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const code = searchParams.get("oobCode") ?? "";
  // Firebase's own emails also link here (it's the project's action URL);
  // anything other than a password reset goes on to Firebase's handler.
  const mode = searchParams.get("mode");
  const otherAction = mode !== null && mode !== "resetPassword";
  const [link, setLink] = useState<LinkState>(
    code
      ? { kind: "checking" }
      : { kind: "invalid", message: "This reset link is incomplete. Ask for a new one below." },
  );
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirm?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (otherAction) {
      window.location.replace(`${FIREBASE_ACTION_URL}?${searchParams.toString()}`);
      return;
    }
    if (!code) return;
    let cancelled = false;
    checkPasswordResetCode(code)
      .then((email) => !cancelled && setLink({ kind: "valid", email }))
      .catch((error) => !cancelled && setLink({ kind: "invalid", message: linkErrorMessage(error) }));
    return () => {
      cancelled = true;
    };
  }, [code, otherAction, searchParams]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const next: typeof fieldErrors = {};
    if (password.length < 8) next.password = "Password must be at least 8 characters.";
    if (confirm !== password) next.confirm = "The passwords don't match.";
    setFieldErrors(next);
    if (next.password || next.confirm) return;

    setLoading(true);
    try {
      await setNewPassword(code, password);
      setDone(true);
    } catch (error) {
      const errorCode = error instanceof FirebaseError ? error.code : "";
      if (errorCode === "auth/expired-action-code" || errorCode === "auth/invalid-action-code") {
        setLink({ kind: "invalid", message: linkErrorMessage(error) });
      } else {
        setFormError(getAuthErrorMessage(error, "Could not change your password. Try again."));
      }
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="space-y-4 text-center lg:text-left">
        <PageTitle>Password changed</PageTitle>
        <PageDescription>
          Your password has been updated. You can now log in with your new password.
        </PageDescription>
        <ButtonLink href={routes.login} className="w-full">
          Log in
        </ButtonLink>
      </div>
    );
  }

  if (link.kind === "checking") {
    return (
      <div className="space-y-2 text-center lg:text-left">
        <PageTitle>Reset password</PageTitle>
        <PageDescription>Checking your reset link...</PageDescription>
      </div>
    );
  }

  if (link.kind === "invalid") {
    return (
      <div className="space-y-4 text-center lg:text-left">
        <PageTitle>Link not working</PageTitle>
        <FormStatus message={link.message} />
        <ButtonLink href={routes.forgotPassword} className="w-full">
          Send a new reset link
        </ButtonLink>
        <p className="text-center text-sm text-muted-foreground">
          <Link href={routes.login} className="ss-link-underline font-medium text-foreground">
            Back to login
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center lg:text-left">
        <PageTitle>Choose a new password</PageTitle>
        <PageDescription>
          For your SterlingSend account <span className="font-medium text-foreground">{link.email}</span>.
        </PageDescription>
      </div>
      <form onSubmit={onSubmit} className="space-y-3" noValidate>
        <FloatingLabelField
          id="new-password"
          label="New password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          showPasswordToggle
          value={password}
          onChange={(v) => {
            setPassword(v);
            setFieldErrors((e) => ({ ...e, password: undefined }));
            setFormError(null);
          }}
          error={fieldErrors.password}
        />
        <FloatingLabelField
          id="confirm-password"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          showPasswordToggle
          value={confirm}
          onChange={(v) => {
            setConfirm(v);
            setFieldErrors((e) => ({ ...e, confirm: undefined }));
            setFormError(null);
          }}
          error={fieldErrors.confirm}
        />
        <FormStatus message={formError} />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Saving..." : "Save new password"}
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        <Link href={routes.login} className="ss-link-underline font-medium text-foreground">
          Back to login
        </Link>
      </p>
    </div>
  );
}
