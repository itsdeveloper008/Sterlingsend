import { requireOnboarding } from "@/actions/auth.actions";
import { ClientsPage } from "@/features/clients/components/clients-page";
import { clientsFromInvoices } from "@/features/clients/lib/clients";
import { serializeInvoices } from "@/features/invoices/lib/serialize";
import { invoiceService } from "@/services/invoice.service";

export const metadata = { title: "Customers" };

export default async function ClientsRoutePage() {
  const { business } = await requireOnboarding();
  const invoices = await invoiceService.getAllInvoices(business.id);

  return (
    <ClientsPage
      clients={clientsFromInvoices(serializeInvoices(invoices))}
      currency={business.currency}
    />
  );
}
