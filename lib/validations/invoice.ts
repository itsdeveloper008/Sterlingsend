import { z } from "zod";
import { INVOICE_STATUSES } from "@/types";
import type { DiscountType } from "@/types";
import {
  createEmptyFormLineItem,
  DEFAULT_FORM_LINE_ITEM_ID,
} from "@/lib/invoice/calculations";
import { INVOICE_LIMITS, isDueBeforeIssue } from "@/lib/validations/invoice-limits";

const isoDateSchema = (label: string) =>
  z
    .string()
    .min(1, `${label} is required`)
    .regex(/^\d{4}-\d{2}-\d{2}$/, `${label} must be a valid date`);

const optionalText = (max: number, label: string) =>
  z
    .string()
    .max(max, `${label} must be ${max} characters or fewer`)
    .optional()
    .or(z.literal(""));

const invoiceStatusSchema = z.enum([
  INVOICE_STATUSES.DRAFT,
  INVOICE_STATUSES.SENT,
  INVOICE_STATUSES.VIEWED,
  INVOICE_STATUSES.PAID,
  INVOICE_STATUSES.OVERDUE,
  INVOICE_STATUSES.CANCELLED,
]);

export const invoiceLineItemSchema = z
  .object({
    id: z.string().min(1),
    description: z
      .string()
      .max(
        INVOICE_LIMITS.itemDescription,
        `Description must be ${INVOICE_LIMITS.itemDescription} characters or fewer`,
      ),
    quantity: z.coerce
      .number()
      .min(0, "Quantity must be 0 or more")
      .max(INVOICE_LIMITS.maxQuantity, "Quantity is too large"),
    unitPrice: z.coerce
      .number()
      .min(0, "Unit price must be 0 or more")
      .max(INVOICE_LIMITS.maxMoney, "Unit price is too large"),
    vatRate: z.coerce
      .number()
      .min(0, "VAT must be 0 or more")
      .max(100, "VAT cannot exceed 100%"),
    discountRate: z.coerce
      .number()
      .min(0, "Discount must be 0 or more")
      .max(INVOICE_LIMITS.maxMoney, "Discount is too large"),
    discountType: z.enum(["percent", "fixed"]).optional(),
  })
  .superRefine((item, ctx) => {
    if (
      (item.discountType ?? "percent") === "percent" &&
      item.discountRate > 100
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Discount percent cannot exceed 100",
        path: ["discountRate"],
      });
    }
  });

export const invoiceFormSchema = z
  .object({
    clientName: z
      .string()
      .trim()
      .min(1, "Client name is required")
      .max(
        INVOICE_LIMITS.name,
        `Client name must be ${INVOICE_LIMITS.name} characters or fewer`,
      ),
    clientEmail: z
      .string()
      .trim()
      .max(INVOICE_LIMITS.email)
      .email("Enter a valid email")
      .optional()
      .or(z.literal("")),
    clientAddress: optionalText(INVOICE_LIMITS.address, "Client address"),
    issueDate: isoDateSchema("Issue date"),
    dueDate: isoDateSchema("Due date"),
    status: invoiceStatusSchema,
    notes: optionalText(INVOICE_LIMITS.notes, "Notes"),
    items: z
      .array(invoiceLineItemSchema)
      .min(1, "Add at least one line item")
      .max(
        INVOICE_LIMITS.maxLineItems,
        `An invoice can have up to ${INVOICE_LIMITS.maxLineItems} line items`,
      ),
  })
  .refine((data) => !isDueBeforeIssue(data.issueDate, data.dueDate), {
    message: "Due date cannot be before the issue date",
    path: ["dueDate"],
  });

export type InvoiceFormData = z.infer<typeof invoiceFormSchema>;

const hexColorSchema = z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Invalid accent colour");

const stampSchema = z.object({
  type: z.enum(["draft", "paid", "pending", "approved", "declined", "cancelled"]),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  size: z.enum(["S", "M", "L"]),
});

/** Server-side check for invoices saved from the editable builder sheet. */
export const builderSavePayloadSchema = z
  .object({
    clientName: invoiceFormSchema.shape.clientName,
    clientEmail: invoiceFormSchema.shape.clientEmail,
    clientAddress: invoiceFormSchema.shape.clientAddress,
    issueDate: invoiceFormSchema.shape.issueDate,
    dueDate: invoiceFormSchema.shape.dueDate,
    status: z.literal(INVOICE_STATUSES.DRAFT),
    notes: invoiceFormSchema.shape.notes,
    items: invoiceFormSchema.shape.items,
    currency: z.string().regex(/^[A-Z]{3}$/, "Invalid currency"),
    invoiceNumber: z
      .string()
      .trim()
      .max(
        INVOICE_LIMITS.invoiceNumber,
        `Invoice number must be ${INVOICE_LIMITS.invoiceNumber} characters or fewer`,
      )
      .optional(),
    templateId: z.string().max(80),
    // null is how the database stores "cleared"; treat it as none.
    accent: hexColorSchema.nullish(),
    stamp: stampSchema.nullish(),
    sheet: z
      .object({
        reference: z.string().max(INVOICE_LIMITS.reference),
        terms: z.string().max(INVOICE_LIMITS.terms),
        sender: z.object({
          name: z.string().max(INVOICE_LIMITS.name),
          address: z.string().max(INVOICE_LIMITS.address),
          email: z.string().max(INVOICE_LIMITS.email),
          phone: z.string().max(INVOICE_LIMITS.phone),
          vatNumber: z.string().max(INVOICE_LIMITS.vatNumber),
          companyNumber: z.string().max(INVOICE_LIMITS.companyNumber),
        }),
        payment: z.object({
          accountHolder: z.string().max(INVOICE_LIMITS.accountHolder),
          bankName: z.string().max(INVOICE_LIMITS.bankName),
          accountIban: z.string().max(INVOICE_LIMITS.accountIban),
          sortSwift: z.string().max(INVOICE_LIMITS.sortSwift + 2),
        }),
      })
      .optional(),
    fromBusinessName: z
      .string()
      .max(
        INVOICE_LIMITS.name,
        `Business name must be ${INVOICE_LIMITS.name} characters or fewer`,
      ),
    fromBusinessEmail: z
      .string()
      .trim()
      .max(INVOICE_LIMITS.email)
      .email("Enter a valid business email")
      .or(z.literal("")),
  })
  .refine((data) => !isDueBeforeIssue(data.issueDate, data.dueDate), {
    message: "Due date cannot be before the issue date",
    path: ["dueDate"],
  });

/** First human-readable message from a failed zod parse. */
export function firstIssueMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Please check the invoice details";
}

export function defaultInvoiceFormValues(
  issueDate: string,
  dueDate: string,
): InvoiceFormData {
  return {
    clientName: "",
    clientEmail: "",
    clientAddress: "",
    issueDate,
    dueDate,
    status: INVOICE_STATUSES.DRAFT,
    notes: "",
    items: [createEmptyFormLineItem(20, DEFAULT_FORM_LINE_ITEM_ID)],
  };
}

export function invoiceToFormData(invoice: {
  clientName: string;
  clientEmail?: string;
  clientAddress?: string;
  issueDate: string;
  dueDate: string;
  status: string;
  notes?: string;
  items: Array<{
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    vatRate: number;
    discountRate: number;
    discountType?: DiscountType;
  }>;
}): InvoiceFormData {
  return {
    clientName: invoice.clientName,
    clientEmail: invoice.clientEmail ?? "",
    clientAddress: invoice.clientAddress ?? "",
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    status: invoice.status as InvoiceFormData["status"],
    notes: invoice.notes ?? "",
    items: invoice.items.map((item) => ({
      id: item.id,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      vatRate: item.vatRate,
      discountRate: item.discountRate,
      discountType: item.discountType ?? "percent",
    })),
  };
}
