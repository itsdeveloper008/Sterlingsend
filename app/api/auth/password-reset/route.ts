import { NextResponse } from "next/server";
import { getAdminAuth } from "@/firebase/admin";
import { isEmailConfigured, sendEmail } from "@/lib/email/resend";
import { buildPasswordResetEmail } from "@/lib/email/password-reset-email";
import { routes } from "@/config/routes";

import type { PasswordResetCheck } from "@/features/auth/lib/password-reset";

// www, not the apex: the apex certificate has been unreliable.
const RESET_PAGE_URL = `https://www.sterlingsend.com${routes.resetPassword}`;

/** Points Firebase's reset link at our own reset page instead of firebaseapp.com. */
function brandedResetUrl(firebaseLink: string): string {
  const code = new URL(firebaseLink).searchParams.get("oobCode");
  if (!code) return firebaseLink;
  const url = new URL(RESET_PAGE_URL);
  url.searchParams.set("oobCode", code);
  return url.toString();
}

// Per-instance throttle so this endpoint can't be used to flood an inbox.
const RESEND_COOLDOWN_MS = 60 * 1000;
const lastSentAt = new Map<string, number>();

/**
 * Says whether a reset email can actually be sent. Firebase reports success
 * even when no account exists, which left people waiting for an email that
 * never came.
 *
 * With `send: true` it also sends our branded reset email and answers
 * `sent: true`. When it answers `sent: false` (email not set up, or sending
 * failed) the caller falls back to Firebase's own email.
 */
export async function POST(request: Request) {
  let email = "";
  let send = false;
  try {
    const body = (await request.json()) as { email?: unknown; send?: unknown };
    email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    send = body.send === true;
  } catch {
    // fall through to the validation error
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  let status: PasswordResetCheck;
  try {
    const user = await getAdminAuth().getUserByEmail(email);
    const providers = user.providerData.map((p) => p.providerId);
    status =
      providers.includes("password") || providers.length === 0
        ? "ok"
        : "google-only";
  } catch (error) {
    if ((error as { code?: string }).code === "auth/user-not-found") {
      return NextResponse.json({ status: "no-account" satisfies PasswordResetCheck });
    }
    console.error("[auth/password-reset]", error);
    return NextResponse.json(
      { error: "Could not check that email. Please try again." },
      { status: 503 },
    );
  }

  if (status !== "ok" || !send || !isEmailConfigured()) {
    return NextResponse.json({ status, sent: false });
  }

  const now = Date.now();
  if (now - (lastSentAt.get(email) ?? 0) < RESEND_COOLDOWN_MS) {
    // One went out a moment ago; don't send another of either kind.
    return NextResponse.json({ status, sent: true });
  }

  try {
    const resetUrl = brandedResetUrl(await getAdminAuth().generatePasswordResetLink(email));
    await sendEmail({ to: email, ...buildPasswordResetEmail({ email, resetUrl }) });
    lastSentAt.set(email, now);
    return NextResponse.json({ status, sent: true });
  } catch (error) {
    console.error("[auth/password-reset] branded email failed", error);
    return NextResponse.json({ status, sent: false });
  }
}
