"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOnboarding } from "@/actions/auth.actions";
import { invoiceService } from "@/services/invoice.service";
import { invoicePaymentService } from "@/services/invoice-payment.service";
import {
  EmailNotConfiguredError,
  isEmailConfigured,
  sendEmail,
} from "@/lib/email/resend";
import { buildInvoiceEmail } from "@/lib/email/invoice-email";
import { INVOICE_LIMITS } from "@/lib/validations/invoice-limits";
import { firstIssueMessage } from "@/lib/validations/invoice";
import {
  formatInvoiceCurrency,
  formatInvoiceDate,
} from "@/features/invoices/lib/format";
import { routes } from "@/config/routes";
import { INVOICE_STATUSES } from "@/types";

const INVOICE_EMAIL_MESSAGE_MAX = INVOICE_LIMITS.emailMessage;

const sendInvoiceEmailSchema = z.object({
  to: z
    .string()
    .trim()
    .min(1, "Enter the client's email")
    .max(INVOICE_LIMITS.email)
    .email("Enter a valid email"),
  message: z
    .string()
    .max(
      INVOICE_EMAIL_MESSAGE_MAX,
      `Message must be ${INVOICE_EMAIL_MESSAGE_MAX} characters or fewer`,
    )
    .optional(),
});

export type EmailActionResult =
  | { success: true; data: { to: string } }
  | { success: false; error: string };

export async function isEmailConfiguredAction(): Promise<boolean> {
  return isEmailConfigured();
}

/**
 * Emails the client a link to the public invoice page. A draft becomes
 * `sent` only after the email has actually been accepted by Resend.
 */
export async function sendInvoiceEmailAction(
  invoiceId: string,
  input: { to: string; message?: string },
): Promise<EmailActionResult> {
  const parsed = sendInvoiceEmailSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: firstIssueMessage(parsed.error) };
  }

  try {
    const { business } = await requireOnboarding();
    const invoice = await invoiceService.getInvoice(invoiceId, business.id);
    if (!invoice) return { success: false, error: "Invoice not found" };
    if (invoice.status === INVOICE_STATUSES.CANCELLED) {
      return { success: false, error: "Cancelled invoices can't be emailed" };
    }

    const link = await invoicePaymentService.ensurePublicLink(
      invoiceId,
      business.id,
    );
    const email = buildInvoiceEmail({
      businessName: business.businessName,
      clientName: invoice.clientName,
      invoiceNumber: invoice.invoiceNumber,
      amount: formatInvoiceCurrency(invoice.totals.total, invoice.currency),
      dueDate: formatInvoiceDate(invoice.dueDate),
      invoiceUrl: link.publicUrl,
      message: parsed.data.message,
    });

    await sendEmail({
      to: parsed.data.to,
      replyTo: business.email,
      ...email,
    });

    if (invoice.status === INVOICE_STATUSES.DRAFT) {
      await invoiceService.updateInvoiceStatus(
        invoiceId,
        business.id,
        INVOICE_STATUSES.SENT,
      );
    }
    if (!invoice.clientEmail) {
      await invoiceService.updateInvoice(invoiceId, business.id, {
        clientEmail: parsed.data.to,
      });
    }

    revalidatePath(routes.invoices);
    revalidatePath(routes.invoice(invoiceId));
    return { success: true, data: { to: parsed.data.to } };
  } catch (error) {
    console.error("[sendInvoiceEmailAction]", error);
    if (error instanceof EmailNotConfiguredError) {
      return {
        success: false,
        error: "Email isn't set up yet. Add RESEND_API_KEY and EMAIL_FROM.",
      };
    }
    return { success: false, error: "Could not send the email. Try again." };
  }
}
