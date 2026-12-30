import {
  calculateInvoiceTotals,
  calculateItemsFromForm,
} from "@/lib/invoice/calculations";
import {
  formatInvoiceCurrency,
  formatInvoiceDate,
} from "@/features/invoices/lib/format";
import type { BuilderInvoice } from "@/features/invoice-builder/types";

export type InvoiceShareMessage = {
  subject: string;
  body: string;
};

/** Plain-text cover note sent alongside the PDF (WhatsApp, email, share sheet). */
export function buildInvoiceShareMessage(
  invoice: BuilderInvoice,
): InvoiceShareMessage {
  const totals = calculateInvoiceTotals(calculateItemsFromForm(invoice.items));
  const number = invoice.invoiceNumber.trim() || "invoice";
  const from = invoice.business.name.trim();
  const to = invoice.customer.name.trim();
  const amount = formatInvoiceCurrency(totals.total, invoice.currency);

  const subject = from ? `Invoice ${number} from ${from}` : `Invoice ${number}`;
  const lines = [
    to ? `Hi ${to},` : "Hi,",
    "",
    `Please find attached invoice ${number} for ${amount}${
      invoice.dueDate ? `, due ${formatInvoiceDate(invoice.dueDate)}` : ""
    }.`,
    "",
    "Thank you,",
    from || undefined,
  ].filter((line): line is string => line !== undefined);

  return { subject, body: lines.join("\n") };
}

export function whatsappShareUrl(message: InvoiceShareMessage) {
  return `https://wa.me/?text=${encodeURIComponent(message.body)}`;
}

export function emailShareUrl(
  message: InvoiceShareMessage,
  to: string | undefined,
) {
  const params = new URLSearchParams({
    subject: message.subject,
    body: message.body,
  });
  // URLSearchParams encodes spaces as "+", which mail clients show literally.
  const query = params.toString().replace(/\+/g, "%20");
  const address = (to ?? "").replace(/[\s?&#]/g, "");
  return `mailto:${address}?${query}`;
}

/** True when the browser can hand this PDF to the OS share sheet. */
export function canShareFile(file: File) {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] })
  );
}
