import { INVOICE_STATUSES, type Invoice } from "@/types";
import { getHistoryDisplayStatus } from "@/features/invoices/lib/display-status";

/** Rolling window for “Paid” totals on the dashboard. */
export const DASHBOARD_PAID_WINDOW_DAYS = 90;

export type DashboardStats = {
  /** Sum of unpaid invoices that are not yet past due (same rule as History). */
  outstandingTotal: number;
  outstandingCount: number;
  /** Sum of unpaid invoices past their due date. */
  overdueTotal: number;
  /** Count of overdue invoices (needs attention). */
  needsAttentionCount: number;
  /**
   * Sum of totals for paid invoices whose payment date falls in the last
   * {@link DASHBOARD_PAID_WINDOW_DAYS} days. Uses `paidAt` when set, otherwise
   * `issueDate` as a fallback for older records missing paidAt.
   */
  paidTotal: number;
  /** Total invoice count excluding soft-deleted (caller should pass non-deleted). */
  invoiceCount: number;
};

/** Works for both Firestore invoices and serialized (string-date) ones. */
type StatsInvoice = Pick<Invoice, "status" | "dueDate" | "issueDate" | "totals"> & {
  paidAt?: Date | string | null;
  createdAt: Date | string;
};

function invoiceAmount(invoice: StatsInvoice) {
  return invoice.totals?.total ?? 0;
}

function paidReferenceDate(invoice: StatsInvoice): Date {
  if (invoice.paidAt) {
    return invoice.paidAt instanceof Date
      ? invoice.paidAt
      : new Date(invoice.paidAt as string);
  }
  return new Date(invoice.issueDate);
}

export function computeDashboardStats(
  invoices: StatsInvoice[],
  now: Date = new Date(),
): DashboardStats {
  const paidCutoff = new Date(now);
  paidCutoff.setDate(paidCutoff.getDate() - DASHBOARD_PAID_WINDOW_DAYS);

  const stats: DashboardStats = {
    outstandingTotal: 0,
    outstandingCount: 0,
    overdueTotal: 0,
    needsAttentionCount: 0,
    paidTotal: 0,
    invoiceCount: invoices.length,
  };

  for (const invoice of invoices) {
    if (invoice.status === INVOICE_STATUSES.CANCELLED) continue;

    const amount = invoiceAmount(invoice);
    const display = getHistoryDisplayStatus({ ...invoice, now });

    if (display === "paid") {
      if (paidReferenceDate(invoice) >= paidCutoff) stats.paidTotal += amount;
    } else if (display === "overdue") {
      stats.overdueTotal += amount;
      stats.needsAttentionCount += 1;
    } else {
      stats.outstandingTotal += amount;
      stats.outstandingCount += 1;
    }
  }

  return stats;
}

export function getOverdueInvoices<T extends StatsInvoice>(invoices: T[]): T[] {
  return invoices
    .filter(
      (invoice) =>
        invoice.status !== INVOICE_STATUSES.CANCELLED &&
        getHistoryDisplayStatus(invoice) === "overdue",
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function getRecentInvoices<T extends StatsInvoice>(
  invoices: T[],
  limit = 5,
): T[] {
  return [...invoices]
    .sort((a, b) => {
      const aTime =
        a.createdAt instanceof Date
          ? a.createdAt.getTime()
          : new Date(String(a.createdAt)).getTime();
      const bTime =
        b.createdAt instanceof Date
          ? b.createdAt.getTime()
          : new Date(String(b.createdAt)).getTime();
      return bTime - aTime;
    })
    .slice(0, limit);
}
