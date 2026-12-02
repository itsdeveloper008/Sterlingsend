import "server-only";

import { escapeHtml } from "@/lib/email/resend";

export function buildInvoiceEmail(input: {
  businessName: string;
  clientName: string;
  invoiceNumber: string;
  amount: string;
  dueDate: string;
  invoiceUrl: string;
  message?: string;
}) {
  const subject = `Invoice ${input.invoiceNumber} from ${input.businessName}`;
  const note = input.message?.trim();

  const text = [
    `Hi ${input.clientName},`,
    "",
    note ||
      `${input.businessName} has sent you invoice ${input.invoiceNumber}.`,
    "",
    `Amount due: ${input.amount}`,
    `Due date: ${input.dueDate}`,
    "",
    `View and pay your invoice: ${input.invoiceUrl}`,
    "",
    `Thanks,`,
    input.businessName,
  ].join("\n");

  const e = escapeHtml;
  const noteHtml = note
    ? e(note).replace(/\n/g, "<br />")
    : `${e(input.businessName)} has sent you invoice <strong>${e(input.invoiceNumber)}</strong>.`;

  const html = `<!doctype html>
<html lang="en-GB">
  <body style="margin:0;padding:24px;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;">
      <tr><td style="padding:28px 28px 8px;">
        <p style="margin:0 0 16px;font-size:15px;">Hi ${e(input.clientName)},</p>
        <p style="margin:0 0 20px;font-size:15px;line-height:1.55;">${noteHtml}</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border-radius:8px;">
          <tr>
            <td style="padding:14px 16px;font-size:13px;color:#64748b;">Amount due</td>
            <td style="padding:14px 16px;font-size:16px;font-weight:700;text-align:right;">${e(input.amount)}</td>
          </tr>
          <tr>
            <td style="padding:0 16px 14px;font-size:13px;color:#64748b;">Due date</td>
            <td style="padding:0 16px 14px;font-size:14px;text-align:right;">${e(input.dueDate)}</td>
          </tr>
        </table>
        <p style="margin:24px 0;text-align:center;">
          <a href="${e(input.invoiceUrl)}" style="display:inline-block;padding:12px 22px;background:#0b7480;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px;">View invoice</a>
        </p>
        <p style="margin:0 0 24px;font-size:14px;">Thanks,<br />${e(input.businessName)}</p>
      </td></tr>
      <tr><td style="padding:14px 28px;border-top:1px solid #e2e8f0;font-size:12px;color:#94a3b8;">
        Sent with SterlingSend. Reply to this email to contact ${e(input.businessName)}.
      </td></tr>
    </table>
  </body>
</html>`;

  return { subject, html, text };
}
