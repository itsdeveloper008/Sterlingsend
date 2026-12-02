import { requireOnboarding } from "@/actions/auth.actions";
import { DashboardOverview } from "@/features/dashboard";
import {
  computeDashboardStats,
  getOverdueInvoices,
  getRecentInvoices,
} from "@/features/dashboard/lib/stats";
import { serializeInvoices } from "@/features/invoices/lib/serialize";
import { invoiceService } from "@/services/invoice.service";

export const metadata = { title: "Home" };

export default async function OverviewPage() {
  const { business } = await requireOnboarding();

  try {
    await invoiceService.markOverdueInvoices({ businessId: business.id });
  } catch (error) {
    // Non-fatal: History still shows past-due invoices as overdue.
    console.error("[overview] Overdue sweep failed", error);
  }

  const invoices = serializeInvoices(
    await invoiceService.getAllInvoices(business.id),
  );

  return (
    <DashboardOverview
      currency={business.currency}
      stats={computeDashboardStats(invoices)}
      overdueInvoices={getOverdueInvoices(invoices).slice(0, 10)}
      recentInvoices={getRecentInvoices(invoices)}
    />
  );
}
