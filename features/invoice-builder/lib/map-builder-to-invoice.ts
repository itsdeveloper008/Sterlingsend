import type { BuilderInvoice } from "@/features/invoice-builder/types";
import type { InvoiceFormLineItem, InvoiceSheetDetails } from "@/types";
import { INVOICE_STATUSES } from "@/types";

export type BuilderSavePayload = {
  clientName: string;
  clientEmail?: string;
  clientAddress?: string;
  issueDate: string;
  dueDate: string;
  status: typeof INVOICE_STATUSES.DRAFT;
  notes?: string;
  items: InvoiceFormLineItem[];
  currency: BuilderInvoice["currency"];
  invoiceNumber?: string;
  templateId: string;
  accent?: string;
  stamp?: BuilderInvoice["stamp"];
  sheet: InvoiceSheetDetails;
  fromBusinessName: string;
  fromBusinessEmail: string;
};

export function builderToSavePayload(
  invoice: BuilderInvoice,
): BuilderSavePayload {
  return {
    clientName: invoice.customer.name.trim(),
    clientEmail: invoice.customer.email.trim() || undefined,
    clientAddress: invoice.customer.address.trim() || undefined,
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    status: INVOICE_STATUSES.DRAFT,
    notes: invoice.notes.trim() || undefined,
    items: invoice.items,
    currency: invoice.currency,
    invoiceNumber: invoice.invoiceNumber.trim() || undefined,
    templateId: invoice.templateId,
    // The database keeps a cleared stamp or colour as null; send "none".
    accent: invoice.accent ?? undefined,
    stamp: invoice.stamp ?? undefined,
    // Kept with the invoice so reopening it shows exactly what was sent.
    sheet: {
      reference: invoice.reference.trim(),
      terms: invoice.terms.trim(),
      sender: {
        name: invoice.business.name.trim(),
        address: invoice.business.address.trim(),
        email: invoice.business.email.trim(),
        phone: invoice.business.phone.trim(),
        vatNumber: invoice.business.vatNumber.trim(),
        companyNumber: invoice.business.companyNumber.trim(),
      },
      payment: {
        accountHolder: invoice.payment.accountHolder.trim(),
        bankName: invoice.payment.bankName.trim(),
        accountIban: invoice.payment.accountIban.trim(),
        sortSwift: invoice.payment.sortSwift.trim(),
      },
    },
    fromBusinessName: invoice.business.name.trim(),
    fromBusinessEmail: invoice.business.email.trim(),
  };
}

export function invoiceDocToBuilder(doc: {
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: BuilderInvoice["currency"];
  notes?: string;
  clientName: string;
  clientEmail?: string;
  clientAddress?: string;
  items: InvoiceFormLineItem[];
  templateId?: string;
  accent?: string | null;
  stamp?: BuilderInvoice["stamp"] | null;
  sheet?: InvoiceSheetDetails;
}): Partial<BuilderInvoice> {
  const sheet = doc.sheet;
  return {
    ...(sheet
      ? {
          reference: sheet.reference,
          terms: sheet.terms,
          showTerms: Boolean(sheet.terms),
          business: { ...sheet.sender },
          showCompanyNumber: Boolean(sheet.sender.companyNumber),
          payment: { ...sheet.payment },
          showPayment: Object.values(sheet.payment).some(Boolean),
        }
      : {}),
    invoiceNumber: doc.invoiceNumber,
    issueDate: doc.issueDate,
    dueDate: doc.dueDate,
    currency: doc.currency,
    notes: doc.notes ?? "",
    templateId: doc.templateId,
    accent: doc.accent ?? undefined,
    stamp: doc.stamp ?? undefined,
    customer: {
      name: doc.clientName,
      email: doc.clientEmail ?? "",
      address: doc.clientAddress ?? "",
    },
    items: doc.items.map((item) => ({
      id: item.id,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      vatRate: item.vatRate,
      discountRate: item.discountRate,
      discountType: item.discountType,
    })),
  };
}
