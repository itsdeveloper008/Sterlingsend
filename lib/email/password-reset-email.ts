import "server-only";

import { escapeHtml } from "@/lib/email/resend";

// www, not the apex: email clients fetch this image directly, and the apex
// certificate has been unreliable.
const LOGO_URL = "https://www.sterlingsend.com/brand/sterlingsend-logo.png";

/**
 * Branded replacement for Firebase's password reset email, whose subject and
 * body Firebase does not allow us to change.
 */
export function buildPasswordResetEmail(input: { email: string; resetUrl: string }) {
  const subject = "Reset your SterlingSend password";

  const text = [
    "Hello,",
    "",
    `We got a request to reset the password for your SterlingSend account, ${input.email}.`,
    "",
    `Choose a new password: ${input.resetUrl}`,
    "",
    "If you didn't ask to reset your password, you can ignore this email. Your password won't change.",
    "",
    "Thanks,",
    "The SterlingSend team",
  ].join("\n");

  const e = escapeHtml;
  const url = e(input.resetUrl);

  const html = `<!doctype html>
<html lang="en-GB">
  <body style="margin:0;padding:32px 16px;background:#f1f8f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;">
      <tr><td style="padding:20px 32px 8px;text-align:center;">
        <img src="${LOGO_URL}" width="104" height="104" alt="SterlingSend" style="display:inline-block;border:0;" />
        <div style="margin-top:-10px;font-size:20px;font-weight:700;color:#0b7480;">SterlingSend</div>
      </td></tr>
      <tr><td style="padding:16px 32px 8px;">
        <h1 style="margin:0 0 12px;font-size:22px;">Reset your password</h1>
        <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#334155;">We got a request to reset the password for your SterlingSend account, <strong>${e(input.email)}</strong>. Tap the button below to choose a new one.</p>
        <p style="margin:0 0 24px;text-align:center;">
          <a href="${url}" style="display:inline-block;padding:14px 32px;background:#0b7480;color:#ffffff;text-decoration:none;border-radius:999px;font-weight:700;font-size:15px;">Reset password</a>
        </p>
        <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#64748b;">If the button doesn't work, copy this link into your browser:</p>
        <p style="margin:0 0 24px;font-size:12px;line-height:1.5;word-break:break-all;"><a href="${url}" style="color:#0b7480;">${url}</a></p>
        <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">If you didn't ask to reset your password, you can ignore this email. Your password won't change.</p>
      </td></tr>
      <tr><td style="padding:24px 32px 32px;border-top:1px solid #e2e8f0;font-size:13px;color:#64748b;">
        Thanks,<br />The SterlingSend team
      </td></tr>
    </table>
  </body>
</html>`;

  return { subject, html, text };
}
