/**
 * Field limits shared by the invoice builder UI and the server-side schemas,
 * so what the sheet lets you type is exactly what the server accepts.
 */
export const INVOICE_LIMITS = {
  invoiceNumber: 30,
  reference: 50,
  name: 100,
  email: 254,
  phone: 20,
  address: 300,
  /** UK VAT numbers are at most 14 chars (GB + 12 digits); 15 leaves headroom for EU formats. */
  vatNumber: 15,
  /** Companies House numbers are 8 characters (e.g. 01234567, SC123456). */
  companyNumber: 8,
  itemDescription: 500,
  notes: 2000,
  terms: 2000,
  accountHolder: 120,
  bankName: 120,
  /** IBANs are at most 34 characters. */
  accountIban: 34,
  /** SWIFT/BIC is 8 or 11; UK sort code is 6 digits (8 with dashes). */
  sortSwift: 11,
  maxLineItems: 100,
  maxQuantity: 1_000_000,
  maxMoney: 999_999_999.99,
  logoBytes: 2 * 1024 * 1024,
  /** Personal note in the "Email invoice" dialog. */
  emailMessage: 1000,
} as const;

/** Letters and digits only, uppercased (VAT, company number, IBAN). */
export function sanitizeAlphanumeric(value: string, max: number): string {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, max);
}

/** Digits, spaces and + ( ) - only. */
export function sanitizePhone(value: string): string {
  return value.replace(/[^0-9+()\-\s]/g, "").slice(0, INVOICE_LIMITS.phone);
}

/** Sort code (12-34-56) or SWIFT/BIC: letters, digits and dashes. */
export function sanitizeSortSwift(value: string): string {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .slice(0, INVOICE_LIMITS.sortSwift);
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

/** ISO yyyy-mm-dd strings compare correctly as strings. */
export function isDueBeforeIssue(issueDate: string, dueDate: string): boolean {
  return Boolean(issueDate && dueDate && dueDate < issueDate);
}
