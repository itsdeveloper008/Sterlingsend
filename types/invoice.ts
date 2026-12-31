import type { BaseDocument, CurrencyCode, SoftDeletable } from "./common";
import type { InvoicePaymentStatus } from "./public-invoice";
import type {
  DiscountType,
  InvoiceItem,
  InvoiceStatus,
  InvoiceTotals,
} from "./invoice-item";

/** What was typed on the builder sheet beyond the client and items. */
export interface InvoiceSheetDetails {
  reference: string;
  terms: string;
  sender: {
    name: string;
    address: string;
    email: string;
    phone: string;
    vatNumber: string;
    companyNumber: string;
  };
  payment: {
    accountHolder: string;
    bankName: string;
    accountIban: string;
    sortSwift: string;
  };
}

export interface Invoice extends BaseDocument, SoftDeletable {
  businessId: string;
  /** Legacy link; new invoices leave this empty and use client* fields. */
  customerId: string;
  invoiceNumber: string;
  invoiceNumberLower: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  clientName: string;
  clientEmail?: string;
  clientAddress?: string;
  items: InvoiceItem[];
  notes?: string;
  currency: CurrencyCode;
  totals: InvoiceTotals;
  /** Catalog template / layout used when the invoice was saved from the builder. */
  templateId?: string;
  /** Accent hex chosen in the builder; missing means default teal. */
  accent?: string;
  /** Visual rubber stamp; omit or undefined means none. Not tied to status. */
  stamp?: {
    type: "draft" | "paid" | "pending" | "approved" | "declined" | "cancelled";
    x: number;
    y: number;
    size: "S" | "M" | "L";
  };
  /** Sender, reference, terms and bank details as typed on the sheet. */
  sheet?: InvoiceSheetDetails;
  publicToken?: string;
  publicUrl?: string;
  paymentEnabled: boolean;
  paymentStatus: InvoicePaymentStatus;
  sentAt?: Date;
  viewedAt?: Date;
  paidAt?: Date;
  stripePaymentIntentId?: string;
  paymentLinkUrl?: string;
}

export type CreateInvoiceInput = Omit<
  Invoice,
  | "id"
  | "createdAt"
  | "updatedAt"
  | "deletedAt"
  | "sentAt"
  | "viewedAt"
  | "paidAt"
  | "invoiceNumberLower"
  | "publicToken"
  | "publicUrl"
  | "paymentEnabled"
  | "paymentStatus"
> & {
  invoiceNumberLower?: string;
  publicToken?: string;
  publicUrl?: string;
  paymentEnabled?: boolean;
  paymentStatus?: InvoicePaymentStatus;
};

export type UpdateInvoiceInput = Partial<
  Omit<
    Invoice,
    "id" | "businessId" | "createdAt" | "updatedAt" | "invoiceNumberLower"
  >
>;

export interface InvoiceFormLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
  /** Percent (0–100) or fixed currency amount, depending on `discountType`. */
  discountRate: number;
  discountType?: DiscountType;
}

export interface InvoiceFormValues {
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  notes: string;
  items: InvoiceFormLineItem[];
}

export interface InvoiceListResult {
  invoices: Invoice[];
  nextCursor: string | null;
  hasMore: boolean;
}

export type {
  DiscountType,
  InvoiceItem,
  InvoiceStatus,
  InvoiceTotals,
  InvoiceSummary,
} from "./invoice-item";
export { INVOICE_STATUSES } from "./invoice-item";
