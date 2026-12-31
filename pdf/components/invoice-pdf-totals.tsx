import { formatInvoiceCurrency } from "@/features/invoices/lib/format";
import type { InvoicePdfDocument } from "@/pdf/types";
import { getTotalsBreakdown } from "@/lib/invoice/calculations";

export function InvoicePdfTotals({ document }: { document: InvoicePdfDocument }) {
  const { totals, currency, items } = document;
  const breakdown = getTotalsBreakdown(items);

  return (
    <section className="invoice-pdf-totals">
      <dl>
        <div>
          <dt>Subtotal</dt>
          <dd>{formatInvoiceCurrency(breakdown.subtotal, currency)}</dd>
        </div>
        {breakdown.discount > 0 ? (
          <div>
            <dt>Discount</dt>
            <dd>-{formatInvoiceCurrency(breakdown.discount, currency)}</dd>
          </div>
        ) : null}
        {totals.vatTotal > 0
          ? breakdown.vatLines.map((line) => (
              <div key={line.rate}>
                <dt>VAT ({line.rate}%)</dt>
                <dd>{formatInvoiceCurrency(line.amount, currency)}</dd>
              </div>
            ))
          : null}
        <div className="invoice-pdf-grand-total">
          <dt>Total</dt>
          <dd>{formatInvoiceCurrency(totals.total, currency)}</dd>
        </div>
      </dl>
    </section>
  );
}
