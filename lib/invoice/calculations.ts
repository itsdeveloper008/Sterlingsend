import type {
  DiscountType,
  InvoiceFormLineItem,
  InvoiceItem,
  InvoiceTotals,
} from "@/types";
import { createId } from "@/lib/id";

export function resolveDiscountType(
  discountType?: DiscountType | null,
): DiscountType {
  return discountType === "fixed" ? "fixed" : "percent";
}

export function calculateLineItem(
  item:
    | InvoiceFormLineItem
    | Omit<InvoiceItem, "lineSubtotal" | "lineVat" | "lineDiscount" | "lineTotal">,
): InvoiceItem {
  const quantity = Number(item.quantity) || 0;
  // Money is held to whole pence so the price shown matches the maths.
  const unitPrice = roundMoney(Number(item.unitPrice) || 0);
  const vatRate = Number(item.vatRate) || 0;
  const discountValue = Math.max(Number(item.discountRate) || 0, 0);
  const discountType = resolveDiscountType(item.discountType);

  const gross = quantity * unitPrice;
  const lineDiscount =
    discountType === "fixed"
      ? Math.min(discountValue, gross)
      : gross * (Math.min(discountValue, 100) / 100);
  const lineSubtotal = Math.max(gross - lineDiscount, 0);
  const lineVat = lineSubtotal * (vatRate / 100);

  return {
    id: item.id,
    description: item.description,
    quantity,
    unitPrice,
    vatRate,
    discountRate: discountValue,
    discountType,
    lineSubtotal: roundMoney(lineSubtotal),
    lineVat: roundMoney(lineVat),
    lineDiscount: roundMoney(lineDiscount),
    lineTotal: roundMoney(lineSubtotal + lineVat),
  };
}

export function calculateInvoiceTotals(items: InvoiceItem[]): InvoiceTotals {
  const subtotal = items.reduce((sum, item) => sum + item.lineSubtotal, 0);
  const vatTotal = items.reduce((sum, item) => sum + item.lineVat, 0);
  const discountTotal = items.reduce((sum, item) => sum + item.lineDiscount, 0);

  return {
    subtotal: roundMoney(subtotal),
    vatTotal: roundMoney(vatTotal),
    discountTotal: roundMoney(discountTotal),
    total: roundMoney(subtotal + vatTotal),
  };
}

export type VatRateLine = { rate: number; amount: number };

export type InvoiceTotalsBreakdown = {
  /** Sum of quantity × price, before any discount. */
  subtotal: number;
  /** Subtotal minus the net figure, so the shown lines always add up. */
  discount: number;
  /** One line per VAT rate in use (a single 0% line when none apply). */
  vatLines: VatRateLine[];
  vatTotal: number;
  total: number;
};

/** Figures for the totals block: subtotal, discount, VAT per rate, total. */
export function getTotalsBreakdown(items: InvoiceItem[]): InvoiceTotalsBreakdown {
  const totals = calculateInvoiceTotals(items);
  const gross = roundMoney(
    items.reduce(
      (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
      0,
    ),
  );
  const subtotal = Math.max(gross, totals.subtotal);

  const byRate = new Map<number, number>();
  for (const item of items) {
    const rate = Number(item.vatRate) || 0;
    if (rate <= 0) continue;
    byRate.set(rate, (byRate.get(rate) ?? 0) + item.lineVat);
  }
  const vatLines = [...byRate.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([rate, amount]) => ({ rate, amount: roundMoney(amount) }));

  return {
    subtotal,
    discount: roundMoney(subtotal - totals.subtotal),
    vatLines: vatLines.length > 0 ? vatLines : [{ rate: 0, amount: 0 }],
    vatTotal: totals.vatTotal,
    total: totals.total,
  };
}

export function calculateItemsFromForm(
  items: InvoiceFormLineItem[],
): InvoiceItem[] {
  return items.map((item) => calculateLineItem(item));
}

export function generateInvoiceNumber(prefix: string, sequence: number) {
  return `${prefix}${sequence}`;
}

export function createEmptyLineItem(vatRate = 20): InvoiceItem {
  return calculateLineItem({
    id: createId(),
    description: "",
    quantity: 1,
    unitPrice: 0,
    vatRate,
    discountRate: 0,
    discountType: "percent",
  });
}

/** Stable id for the first empty row so SSR + client hydration match. */
export const DEFAULT_FORM_LINE_ITEM_ID = "line-item-1";

export function createEmptyFormLineItem(
  vatRate = 20,
  id?: string,
): InvoiceFormLineItem {
  return {
    id: id ?? createId(),
    description: "",
    quantity: 1,
    unitPrice: 0,
    vatRate,
    discountRate: 0,
    discountType: "percent",
  };
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}
