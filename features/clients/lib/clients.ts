import { INVOICE_STATUSES } from "@/types";
import type { SerializedInvoice } from "@/features/invoices/lib/format";
import { getHistoryDisplayStatus } from "@/features/invoices/lib/display-status";

/**
 * A customer as derived from saved invoices. There is no separate customers
 * collection (CRM was removed); clients are grouped by email, else by name.
 */
export type ClientSummary = {
  key: string;
  name: string;
  email: string;
  address: string;
  invoiceCount: number;
  /** Sum of non-cancelled invoices. */
  totalBilled: number;
  /** Unpaid, including overdue. */
  outstanding: number;
  overdueCount: number;
  lastIssueDate: string;
};

export function clientKey(name: string, email?: string): string {
  const normalizedEmail = email?.trim().toLowerCase();
  if (normalizedEmail) return `e:${normalizedEmail}`;
  return `n:${name.trim().toLowerCase().replace(/\s+/g, " ")}`;
}

/** Invoices should be newest first so the latest name/address wins. */
export function clientsFromInvoices(
  invoices: SerializedInvoice[],
): ClientSummary[] {
  const byKey = new Map<string, ClientSummary>();

  for (const invoice of invoices) {
    const name = invoice.clientName?.trim();
    if (!name) continue;
    const key = clientKey(name, invoice.clientEmail);
    let client = byKey.get(key);
    if (!client) {
      client = {
        key,
        name,
        email: invoice.clientEmail?.trim() ?? "",
        address: invoice.clientAddress?.trim() ?? "",
        invoiceCount: 0,
        totalBilled: 0,
        outstanding: 0,
        overdueCount: 0,
        lastIssueDate: invoice.issueDate,
      };
      byKey.set(key, client);
    }

    if (!client.address && invoice.clientAddress?.trim()) {
      client.address = invoice.clientAddress.trim();
    }
    if (invoice.issueDate > client.lastIssueDate) {
      client.lastIssueDate = invoice.issueDate;
    }
    client.invoiceCount += 1;

    if (invoice.status === INVOICE_STATUSES.CANCELLED) continue;
    const amount = invoice.totals?.total ?? 0;
    client.totalBilled += amount;
    const display = getHistoryDisplayStatus(invoice);
    if (display !== "paid") client.outstanding += amount;
    if (display === "overdue") client.overdueCount += 1;
  }

  return [...byKey.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "en-GB", { sensitivity: "base" }),
  );
}
