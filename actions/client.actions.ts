"use server";

import { requireOnboarding } from "@/actions/auth.actions";
import { invoiceService } from "@/services/invoice.service";
import { serializeInvoices } from "@/features/invoices/lib/serialize";
import {
  clientsFromInvoices,
  type ClientSummary,
} from "@/features/clients/lib/clients";

export type ClientActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

/** Previous clients for the builder's "Choose a saved client" picker. */
export async function listClientsAction(): Promise<
  ClientActionResult<ClientSummary[]>
> {
  try {
    const { business } = await requireOnboarding();
    const invoices = await invoiceService.getAllInvoices(business.id);
    return { success: true, data: clientsFromInvoices(serializeInvoices(invoices)) };
  } catch (error) {
    console.error("[listClientsAction]", error);
    return { success: false, error: "Could not load customers" };
  }
}
