"use client";

import { useMemo, useState } from "react";
import { FilePlus2, Search, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ButtonLink } from "@/components/ui/button-link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DataSurface,
  EmptyState,
  PageHeader,
  PageShell,
} from "@/components/design-system";
import {
  formatInvoiceCurrency,
  formatInvoiceDate,
} from "@/features/invoices/lib/format";
import type { ClientSummary } from "@/features/clients/lib/clients";
import { routes } from "@/config/routes";

function newInvoiceHref(client: ClientSummary) {
  return `${routes.createInvoice}?client=${encodeURIComponent(client.key)}`;
}

export function ClientsPage({
  clients,
  currency,
}: {
  clients: ClientSummary[];
  currency: string;
}) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return clients;
    return clients.filter(
      (client) =>
        client.name.toLowerCase().includes(term) ||
        client.email.toLowerCase().includes(term),
    );
  }, [clients, search]);

  return (
    <PageShell className="ss-calm-zone">
      <PageHeader
        title="Customers"
        description="Everyone you've invoiced. Start a new invoice with their details filled in."
      />

      {clients.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers yet"
          description="Customers appear here automatically once you save an invoice with a client name."
          action={
            <ButtonLink href={routes.createInvoice}>Create invoice</ButtonLink>
          }
        />
      ) : (
        <>
          <div className="relative max-w-md">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or email..."
              className="pl-9"
              aria-label="Search customers"
            />
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-[var(--radius-lg)] border border-dashed border-border-subtle px-6 py-12 text-center text-sm text-muted-foreground">
              No customers match your search.
            </div>
          ) : (
            <>
              {/* Phones: one card per customer, so amounts and the button fit. */}
              <ul className="space-y-3 sm:hidden" aria-label="Customers">
                {filtered.map((client) => (
                  <li
                    key={client.key}
                    className="rounded-[var(--radius-lg)] border border-border-subtle bg-card p-4"
                  >
                    <p className="truncate font-medium text-foreground">
                      {client.name}
                    </p>
                    {client.email ? (
                      <p className="truncate text-xs text-muted-foreground">
                        {client.email}
                      </p>
                    ) : null}
                    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          Invoices
                        </dt>
                        <dd className="tabular-nums">{client.invoiceCount}</dd>
                      </div>
                      <div className="text-right">
                        <dt className="text-xs text-muted-foreground">
                          Outstanding
                        </dt>
                        <dd
                          className={
                            client.overdueCount > 0
                              ? "font-medium tabular-nums text-destructive"
                              : "tabular-nums"
                          }
                        >
                          {formatInvoiceCurrency(client.outstanding, currency)}
                          {client.overdueCount > 0 ? (
                            <span className="block text-xs">
                              {client.overdueCount} overdue
                            </span>
                          ) : null}
                        </dd>
                      </div>
                    </dl>
                    <ButtonLink
                      href={newInvoiceHref(client)}
                      variant="outline"
                      size="sm"
                      className="mt-3 w-full"
                    >
                      <FilePlus2 className="mr-1.5 h-4 w-4" />
                      New invoice
                    </ButtonLink>
                  </li>
                ))}
              </ul>
              <DataSurface className="hidden sm:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead className="hidden md:table-cell">
                        Last invoice
                      </TableHead>
                      <TableHead className="text-right">Invoices</TableHead>
                      <TableHead className="hidden text-right sm:table-cell">
                        Billed
                      </TableHead>
                      <TableHead className="text-right">Outstanding</TableHead>
                      <TableHead>
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((client) => (
                      <TableRow key={client.key}>
                        <TableCell className="max-w-[16rem]">
                          <p className="truncate font-medium text-foreground">
                            {client.name}
                          </p>
                          {client.email ? (
                            <p className="truncate text-xs text-muted-foreground">
                              {client.email}
                            </p>
                          ) : null}
                        </TableCell>
                        <TableCell className="hidden text-muted-foreground md:table-cell">
                          {formatInvoiceDate(client.lastIssueDate)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {client.invoiceCount}
                        </TableCell>
                        <TableCell className="hidden text-right tabular-nums sm:table-cell">
                          {formatInvoiceCurrency(client.totalBilled, currency)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          <span
                            className={
                              client.overdueCount > 0
                                ? "font-medium text-destructive"
                                : undefined
                            }
                          >
                            {formatInvoiceCurrency(
                              client.outstanding,
                              currency,
                            )}
                          </span>
                          {client.overdueCount > 0 ? (
                            <p className="text-xs text-destructive">
                              {client.overdueCount} overdue
                            </p>
                          ) : null}
                        </TableCell>
                        <TableCell className="text-right">
                          <ButtonLink
                            href={newInvoiceHref(client)}
                            variant="outline"
                            size="sm"
                          >
                            <FilePlus2 className="mr-1.5 h-4 w-4" />
                            New invoice
                          </ButtonLink>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </DataSurface>
            </>
          )}
        </>
      )}
    </PageShell>
  );
}
