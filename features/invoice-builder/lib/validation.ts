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
