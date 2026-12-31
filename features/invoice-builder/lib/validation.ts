import type { BuilderInvoice } from "@/features/invoice-builder/types";
import {
  isDueBeforeIssue,
  isValidEmail,
} from "@/lib/validations/invoice-limits";

export type BuilderFieldErrors = Partial<
  Record<
    "invoiceNumber" | "businessEmail" | "customerEmail" | "dueDate",
    string
  >
>;

/**
 * Inline errors for the editable sheet. Length limits are enforced by
 * maxLength on the inputs, so only format/logic problems show here.
 */
export function getBuilderFieldErrors(
  invoice: BuilderInvoice,
): BuilderFieldErrors {
  const errors: BuilderFieldErrors = {};

  if (!invoice.invoiceNumber.trim()) {
    errors.invoiceNumber = "Invoice number is required";
  }
  const businessEmail = invoice.business.email.trim();
  if (businessEmail && !isValidEmail(businessEmail)) {
    errors.businessEmail = "Enter a valid email";
  }
  const customerEmail = invoice.customer.email.trim();
  if (customerEmail && !isValidEmail(customerEmail)) {
    errors.customerEmail = "Enter a valid email";
  }
  if (isDueBeforeIssue(invoice.issueDate, invoice.dueDate)) {
    errors.dueDate = "Due date is before the issue date";
  }

  return errors;
}

export function firstBuilderError(errors: BuilderFieldErrors): string | null {
  return (
    errors.invoiceNumber ??
    errors.dueDate ??
    errors.customerEmail ??
    errors.businessEmail ??
    null
  );
}

/**
 * What must be filled in before the invoice can be downloaded, shared or
 * printed. Covers the GOV.UK basics plus the inline format errors.
 */
export function getBuilderExportIssues(invoice: BuilderInvoice): string[] {
  const issues: string[] = [];
  const errors = getBuilderFieldErrors(invoice);

  if (!invoice.business.name.trim()) issues.push("your business name");
  if (!invoice.customer.name.trim()) issues.push("the client name (Billed to)");
  if (invoice.items.some((item) => !item.description.trim())) {
    issues.push("a description for every item");
  }
  if (errors.invoiceNumber) issues.push("an invoice number");
  if (errors.businessEmail) issues.push("a valid email for your business");
  if (errors.customerEmail) issues.push("a valid client email");
  if (errors.dueDate) issues.push("a due date on or after the issue date");

  return issues;
}

/**
 * Soft check of a UK VAT number: GB or XI, then 9 or 12 digits (or the
 * GD/HA government formats). A warning only, so non-UK numbers still work.
 */
export function vatNumberWarning(vatNumber: string): string | undefined {
  const value = vatNumber.replace(/\s+/g, "").toUpperCase();
  if (!value) return undefined;
  if (/^(GB|XI)?(\d{9}|\d{12}|GD\d{3}|HA\d{3})$/.test(value)) return undefined;
  return "This does not look like a UK VAT number (e.g. GB123456789)";
}
