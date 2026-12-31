import {
  createDefaultBuilderInvoice,
  paymentTermsForDates,
} from "@/features/invoice-builder/lib/defaults";
import type { BuilderInvoice } from "@/features/invoice-builder/types";
import type { InvoicePdfDocument } from "@/pdf/types";
import { isCurrencyCode } from "@/config/currencies";

/** Map the History / public PDF document into the live builder sheet model. */
export function pdfDocumentToBuilder(doc: InvoicePdfDocument): BuilderInvoice {
  const base = createDefaultBuilderInvoice();
  const currency = isCurrencyCode(doc.currency) ? doc.currency : base.currency;
  // What was typed on the invoice wins over the current Account details.
  const sheet = doc.sheet;

  return {
    ...base,
    invoiceNumber: doc.invoiceNumber,
    issueDate: doc.issueDate,
    dueDate: doc.dueDate,
    currency,
    notes: doc.notes ?? "",
    templateId: doc.templateId || base.templateId,
    accent: doc.accent,
    stamp: doc.stamp,
    paymentTermsDays: paymentTermsForDates(doc.issueDate, doc.dueDate),
    ...(sheet
      ? {
          reference: sheet.reference,
          terms: sheet.terms,
          showTerms: Boolean(sheet.terms),
          showCompanyNumber: Boolean(sheet.sender.companyNumber),
          showPayment: Object.values(sheet.payment).some(Boolean),
        }
      : {}),
    logoDataUrl: doc.business.logoUrl || undefined,
    business: sheet
      ? { ...sheet.sender }
      : {
          name: doc.business.name,
          address: doc.business.addressLines.join("\n"),
          email: doc.business.email,
          phone: doc.business.phone ?? "",
          vatNumber: doc.business.vatNumber ?? "",
          companyNumber: "",
        },
    customer: {
      name: doc.customer.name,
      address: doc.customer.addressLines.join("\n"),
      email: doc.customer.email ?? "",
    },
    payment: sheet
      ? { ...sheet.payment }
      : {
          accountHolder: doc.business.bankDetails?.accountName ?? "",
          bankName: "",
          accountIban: doc.business.bankDetails?.accountNumber ?? "",
          sortSwift: doc.business.bankDetails?.sortCode ?? "",
        },
    items:
      doc.items.length > 0
        ? doc.items.map((item, index) => ({
            id: item.id || `line-${index}`,
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            vatRate: item.vatRate,
            discountRate: item.discountRate ?? 0,
            discountType: item.discountType ?? "percent",
          }))
        : base.items,
  };
}
