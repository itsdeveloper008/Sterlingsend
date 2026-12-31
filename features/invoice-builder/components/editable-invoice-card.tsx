"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Calendar, Plus, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import {
  calculateItemsFromForm,
  calculateInvoiceTotals,
  getTotalsBreakdown,
  resolveDiscountType,
} from "@/lib/invoice/calculations";
import { formatInvoiceCurrency } from "@/features/invoices/lib/format";
import {
  addDaysToIsoDate,
  daysBetweenIsoDates,
  hasPaymentDetails,
  PAYMENT_TERMS_OPTIONS,
  paymentTermsForDates,
} from "@/features/invoice-builder/lib/defaults";
import type {
  BuilderInvoice,
  BuilderInvoiceAction,
  PaymentTermsChoice,
} from "@/features/invoice-builder/types";
import { getCurrencySymbol } from "@/config/currencies";
import { getInvoiceTemplate } from "@/pdf/templates/catalog";
import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";
import { InvoiceStampOverlay } from "@/features/invoice-builder/components/invoice-stamp-overlay";
import type { InvoiceStamp } from "@/features/invoice-builder/lib/stamps";
import { computeAccentVars, DEFAULT_ACCENT_HEX } from "@/lib/invoice-accent";
import {
  INVOICE_LIMITS,
  sanitizeAlphanumeric,
  sanitizePhone,
  sanitizeSortSwift,
} from "@/lib/validations/invoice-limits";
import {
  getBuilderFieldErrors,
  vatNumberWarning,
} from "@/features/invoice-builder/lib/validation";
import "@/features/invoice-builder/styles/invoice-builder.css";

const MONEY_MAX = INVOICE_LIMITS.maxMoney;
const LOGO_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/svg+xml"];

/** Inline field error; never printed or exported to PDF. */
function FieldIssue({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="builder-field-issue no-print" role="alert">
      {message}
    </p>
  );
}

/** Shows "120 / 2000" once a long field passes 80% of its limit. */
function CharCount({ value, max }: { value: string; max: number }) {
  if (value.length < max * 0.8) return null;
  return (
    <p
      className={cn(
        "builder-char-count no-print",
        value.length >= max && "builder-char-count--full",
      )}
      aria-live="polite"
    >
      {value.length} / {max}
    </p>
  );
}

function autoGrow(event: React.FormEvent<HTMLTextAreaElement>) {
  const el = event.currentTarget;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

function formatMoneyDisplay(n: number): string {
  if (!Number.isFinite(n)) return "0.00";
  return n.toLocaleString("en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function parseMoneyDraft(raw: string): number {
  const cleaned = raw.replace(/,/g, "").trim();
  if (cleaned === "" || cleaned === ".") return 0;
  const n = Number(cleaned);
  if (!Number.isFinite(n) || n < 0) return 0;
  // Whole pence, so 0.335 is kept as 0.34 and the maths matches the screen.
  return Math.min(MONEY_MAX, Math.round(n * 100) / 100);
}

function measureTextWidth(text: string, font: string): number {
  if (typeof document === "undefined") return 0;
  const canvas =
    (measureTextWidth as unknown as { _c?: HTMLCanvasElement })._c ??
    document.createElement("canvas");
  (measureTextWidth as unknown as { _c?: HTMLCanvasElement })._c = canvas;
  const ctx = canvas.getContext("2d");
  if (!ctx) return text.length * 8;
  ctx.font = font;
  return ctx.measureText(text).width;
}

/** Step font 15→13 (then 12/11 if still needed) so values never clip. */
function fitNumericEl(el: HTMLElement | null) {
  if (!el) return;
  const full =
    el instanceof HTMLInputElement ? el.value : (el.textContent ?? "");
  if (full) el.setAttribute("title", full);
  const style = window.getComputedStyle(el);
  const available = Math.max(0, el.clientWidth);
  const weight = style.fontWeight || "400";
  const family = style.fontFamily || "sans-serif";
  for (const size of [15, 14, 13, 12, 11, 10, 9] as const) {
    el.style.fontSize = `${size}px`;
    const width = measureTextWidth(full, `${weight} ${size}px ${family}`);
    if (width <= available + 1) break;
  }
}

/** Price / money cell: commas + 2dp on blur; raw while editing. */
function LineItemMoneyInput({
  value,
  onCommit,
  ariaLabel,
  className,
  max = MONEY_MAX,
}: {
  value: number;
  onCommit: (n: number) => void;
  ariaLabel: string;
  className?: string;
  max?: number;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const ref = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    fitNumericEl(ref.current);
  }, [value, editing, draft]);

  return (
    <input
      ref={ref}
      className={cn("builder-field builder-num-field", className)}
      inputMode="decimal"
      value={editing ? draft : formatMoneyDisplay(value)}
      onFocus={() => {
        setEditing(true);
        setDraft(Number.isFinite(value) ? String(value) : "0");
      }}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={(event) => {
        // Prefer the live DOM value so Playwright fill / IME commits match.
        const next = Math.min(
          max,
          parseMoneyDraft(event.currentTarget.value || draft),
        );
        onCommit(next);
        setEditing(false);
      }}
      aria-label={ariaLabel}
    />
  );
}

function LineItemPlainNumberInput({
  value,
  onCommit,
  ariaLabel,
  className,
  min = 0,
  max,
}: {
  value: number;
  onCommit: (n: number) => void;
  ariaLabel: string;
  className?: string;
  min?: number;
  max?: number;
}) {
  const ref = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    fitNumericEl(ref.current);
  }, [value]);

  return (
    <input
      ref={ref}
      className={cn("builder-field builder-num-field", className)}
      type="number"
      min={min}
      max={max}
      step="any"
      value={Number.isFinite(value) ? value : 0}
      onKeyDown={(event) => {
        // No minus or exponent: "-5" used to turn into "05".
        if (
          event.key === "-" ||
          event.key === "+" ||
          event.key === "e" ||
          event.key === "E"
        ) {
          event.preventDefault();
          if (event.key === "-") {
            toast.info("Negative numbers are not allowed here", {
              id: "builder-no-negative",
            });
          }
        }
      }}
      onChange={(event) => {
        const raw = event.target.value;
        let n = Number(raw);
        if (!Number.isFinite(n)) n = 0;
        if (max != null) n = Math.min(max, n);
        n = Math.max(min, n);
        // Drop leading zeros ("05" → "5") that React leaves in the box.
        if (/^0\d/.test(raw)) event.target.value = String(n);
        onCommit(n);
      }}
      onBlur={(event) => {
        const shown = Number.isFinite(value) ? String(value) : "0";
        if (event.currentTarget.value !== shown)
          event.currentTarget.value = shown;
      }}
      aria-label={ariaLabel}
    />
  );
}

function LineTotalCell({ text }: { text: string }) {
  const ref = useRef<HTMLTableCellElement>(null);
  useLayoutEffect(() => {
    fitNumericEl(ref.current);
  }, [text]);
  return (
    <td
      ref={ref}
      className="num builder-col-total builder-line-total font-semibold tabular-nums text-[#0F172A]"
      data-label="Total"
      title={text}
    >
      {text}
    </td>
  );
}

/** Amount with symbol glued (or NBSP before code when no symbol). Never wraps. */
function formatTotalAmountText(amount: number, currency: string): string {
  const digits = formatMoneyDisplay(amount);
  const symbol = getCurrencySymbol(currency);
  const hasGlyph =
    Boolean(symbol) && symbol !== currency && !/^[A-Z]{3}$/.test(symbol);
  if (hasGlyph) return `${symbol}${digits}`;
  return `${currency}\u00A0${digits}`;
}

function fitAmountEl(
  el: HTMLElement | null,
  sizes: readonly number[] = [28, 24, 22, 20, 18, 16],
) {
  if (!el) return;
  const text = el.textContent ?? "";
  if (text) el.setAttribute("title", text.replace(/\u00A0/g, " "));
  const style = window.getComputedStyle(el);
  const available = Math.max(0, el.clientWidth);
  const weight = style.fontWeight || "800";
  const family = style.fontFamily || "sans-serif";
  for (const size of sizes) {
    el.style.fontSize = `${size}px`;
    const width = measureTextWidth(text, `${weight} ${size}px ${family}`);
    if (width <= available + 1) break;
  }
}

function FitAmount({
  text,
  className,
  sizes,
}: {
  text: string;
  className?: string;
  sizes?: readonly number[];
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    fitAmountEl(ref.current, sizes);
  }, [text, sizes]);
  return (
    <span ref={ref} className={className} title={text.replace(/\u00A0/g, " ")}>
      {text}
    </span>
  );
}

/**
 * Medium-length editable invoice sheet (home hero + /create-invoice).
 */
export function EditableInvoiceCard({
  invoice,
  dispatch,
  onLogoFile,
  className,
  currencySelect,
  clientPicker,
  servicePicker,
  stampRepositioning = false,
  onStampChange,
  onExitStampReposition,
  stampAnimate = false,
}: {
  invoice: BuilderInvoice;
  dispatch: React.Dispatch<BuilderInvoiceAction>;
  onLogoFile: (file: File | null) => void;
  className?: string;
  currencySelect?: ReactNode;
  /** Optional "pick a previous client" control shown under Billed to. */
  clientPicker?: ReactNode;
  /** Optional "add a saved service" control beside Add Item. */
  servicePicker?: ReactNode;
  stampRepositioning?: boolean;
  onStampChange?: (stamp: InvoiceStamp) => void;
  onExitStampReposition?: () => void;
  stampAnimate?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const calculatedItems = calculateItemsFromForm(invoice.items);
  const totals = calculateInvoiceTotals(calculatedItems);
  const breakdown = getTotalsBreakdown(calculatedItems);
  const paymentFilled = hasPaymentDetails(invoice.payment);
  const companyFilled = Boolean(invoice.business.companyNumber.trim());
  const termsFilled = Boolean(invoice.terms.trim());
  const currencySymbol = getCurrencySymbol(invoice.currency);
  const template = getInvoiceTemplate(invoice.templateId);
  const accentHex = invoice.accent ?? DEFAULT_ACCENT_HEX;
  const accentVars = computeAccentVars(accentHex);
  const notesEmpty = !invoice.notes.trim();
  const referenceEmpty = !invoice.reference.trim();
  const errors = getBuilderFieldErrors(invoice);
  const vatWarning = vatNumberWarning(invoice.business.vatNumber);
  const footerVisible =
    Boolean(invoice.business.name.trim()) ||
    Boolean(invoice.business.email.trim());

  function applyPaymentTerms(choice: PaymentTermsChoice) {
    dispatch({
      type: "patch",
      patch:
        choice === "custom"
          ? { paymentTermsDays: choice }
          : {
              paymentTermsDays: choice,
              dueDate: addDaysToIsoDate(invoice.issueDate, choice),
            },
    });
  }

  const customDays = daysBetweenIsoDates(invoice.issueDate, invoice.dueDate);
  const customTermsLabel =
    invoice.paymentTermsDays === "custom" &&
    customDays != null &&
    customDays > 0
      ? `${customDays} days`
      : "Custom";

  /** A preset moves the due date with the issue date; custom keeps it. */
  function changeIssueDate(issueDate: string) {
    const days = invoice.paymentTermsDays;
    dispatch({
      type: "patch",
      patch:
        days === "custom" || !issueDate
          ? { issueDate }
          : { issueDate, dueDate: addDaysToIsoDate(issueDate, days) },
    });
  }

  /** A hand-picked due date switches the terms to the match, or Custom. */
  function changeDueDate(dueDate: string) {
    dispatch({
      type: "patch",
      patch: {
        dueDate,
        paymentTermsDays: paymentTermsForDates(invoice.issueDate, dueDate),
      },
    });
  }

  return (
    <article
      className={cn("builder-card", className)}
      data-invoice-builder-card
      data-template={template.id}
      data-layout={template.layout}
      style={
        {
          ...accentVars,
        } as CSSProperties
      }
    >
      <div className="builder-accent" aria-hidden />
      <div className="builder-sidebar-rail" aria-hidden />
      {invoice.stamp ? (
        <InvoiceStampOverlay
          stamp={invoice.stamp}
          repositioning={stampRepositioning}
          onChange={onStampChange ?? (() => {})}
          onExitReposition={onExitStampReposition ?? (() => {})}
          animate={stampAnimate}
        />
      ) : null}
      <div
        className={cn(
          "builder-card-inner",
          stampRepositioning && "builder-card-inner--inert",
        )}
      >
        <header className="builder-header builder-header--compact">
          <div className="builder-header-left min-w-0">
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/svg+xml"
              className="sr-only"
              aria-label="Upload your logo"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                event.target.value = "";
                if (file && !LOGO_TYPES.includes(file.type)) {
                  toast.error("Logo must be a PNG, JPG or SVG image");
                  return;
                }
                if (file && file.size > INVOICE_LIMITS.logoBytes) {
                  toast.error("Logo must be 2 MB or smaller");
                  return;
                }
                onLogoFile(file);
              }}
            />
            {invoice.logoDataUrl ? (
              <div className="builder-logo-wrap">
                <button
                  type="button"
                  className="block"
                  onClick={() => fileRef.current?.click()}
                  aria-label="Change logo"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={invoice.logoDataUrl}
                    alt="Business logo"
                    className="builder-logo-preview"
                  />
                </button>
                <button
                  type="button"
                  className="builder-logo-remove clay no-print"
                  onClick={() => onLogoFile(null)}
                  aria-label="Remove logo"
                >
                  <X className="h-3.5 w-3.5" aria-hidden strokeWidth={2} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="builder-logo-box"
                onClick={() => fileRef.current?.click()}
              >
                <Upload className="h-4 w-4" aria-hidden />
                Logo
              </button>
            )}
            <h2 className="builder-title">INVOICE</h2>
            <input
              className={cn(
                "builder-field builder-invoice-no",
                errors.invoiceNumber && "builder-field--invalid",
              )}
              maxLength={INVOICE_LIMITS.invoiceNumber}
              aria-invalid={errors.invoiceNumber ? true : undefined}
              aria-describedby={
                errors.invoiceNumber ? "builder-err-invoice-no" : undefined
              }
              value={invoice.invoiceNumber}
              onChange={(event) =>
                dispatch({
                  type: "patch",
                  patch: { invoiceNumber: event.target.value },
                })
              }
              placeholder="INV-001"
              aria-label="Invoice number"
            />
            <FieldIssue
              id="builder-err-invoice-no"
              message={errors.invoiceNumber}
            />
            <input
              className={cn(
                "builder-field builder-reference",
                referenceEmpty && "builder-empty-print",
              )}
              maxLength={INVOICE_LIMITS.reference}
              value={invoice.reference}
              onChange={(event) =>
                dispatch({
                  type: "patch",
                  patch: { reference: event.target.value },
                })
              }
              placeholder="Reference (optional)"
              aria-label="Reference or PO number"
            />
          </div>

          <div className="builder-company text-right">
            <input
              className="builder-field text-base font-bold text-[#0F172A] text-right"
              maxLength={INVOICE_LIMITS.name}
              value={invoice.business.name}
              onChange={(event) =>
                dispatch({
                  type: "patchBusiness",
                  patch: { name: event.target.value },
                })
              }
              placeholder="Your Company"
              aria-label="Business name"
            />
            <textarea
              className="builder-field builder-field--area builder-field--muted mt-1 text-right"
              rows={2}
              maxLength={INVOICE_LIMITS.address}
              value={invoice.business.address}
              onChange={(event) =>
                dispatch({
                  type: "patchBusiness",
                  patch: { address: event.target.value },
                })
              }
              onInput={autoGrow}
              placeholder="14 Quay Street, Bristol BS1 4AX"
              aria-label="Business address"
            />
            <input
              className={cn(
                "builder-field builder-field--muted text-right",
                errors.businessEmail && "builder-field--invalid",
              )}
              type="email"
              maxLength={INVOICE_LIMITS.email}
              aria-invalid={errors.businessEmail ? true : undefined}
              aria-describedby={
                errors.businessEmail ? "builder-err-business-email" : undefined
              }
              value={invoice.business.email}
              onChange={(event) =>
                dispatch({
                  type: "patchBusiness",
                  patch: { email: event.target.value },
                })
              }
              placeholder="your@email.com"
              aria-label="Business email"
            />
            <FieldIssue
              id="builder-err-business-email"
              message={errors.businessEmail}
            />
            <input
              className={cn(
                "builder-field builder-field--muted text-right",
                !invoice.business.phone.trim() && "builder-empty-print",
              )}
              type="tel"
              maxLength={INVOICE_LIMITS.phone}
              value={invoice.business.phone}
              onChange={(event) =>
                dispatch({
                  type: "patchBusiness",
                  patch: { phone: sanitizePhone(event.target.value) },
                })
              }
              placeholder="Phone Number"
              aria-label="Phone"
            />
            <div
              className={cn(
                "builder-vat-row mt-0.5 flex items-baseline justify-end gap-1.5 text-sm",
                !invoice.business.vatNumber.trim() && "builder-empty-print",
              )}
            >
              <span className="builder-vat-label shrink-0 font-medium not-italic">
                VAT no.
              </span>
              <input
                className="builder-field builder-field--muted w-auto min-w-[8rem] text-right"
                maxLength={INVOICE_LIMITS.vatNumber}
                value={invoice.business.vatNumber}
                onChange={(event) =>
                  dispatch({
                    type: "patchBusiness",
                    patch: {
                      vatNumber: sanitizeAlphanumeric(
                        event.target.value,
                        INVOICE_LIMITS.vatNumber,
                      ),
                    },
                  })
                }
                placeholder="Add VAT number"
                aria-label="VAT number"
                aria-describedby={vatWarning ? "builder-warn-vat" : undefined}
              />
            </div>
            <FieldIssue id="builder-warn-vat" message={vatWarning} />
            {/* Labelled like the VAT number, so the PDF reads
                "Company no. 12345678", not a bare number. */}
            <div
              className={cn(
                "builder-vat-row mt-0.5 flex items-baseline justify-end gap-1.5 text-sm",
                !companyFilled && "builder-empty-print",
              )}
            >
              <span className="builder-vat-label shrink-0 font-medium not-italic">
                Company no.
              </span>
              <input
                className="builder-field builder-field--muted w-auto min-w-[8rem] text-right"
                maxLength={INVOICE_LIMITS.companyNumber}
                value={invoice.business.companyNumber}
                onChange={(event) =>
                  dispatch({
                    type: "patchBusiness",
                    patch: {
                      companyNumber: sanitizeAlphanumeric(
                        event.target.value,
                        INVOICE_LIMITS.companyNumber,
                      ),
                    },
                  })
                }
                placeholder="Optional"
                aria-label="Company number"
              />
            </div>
          </div>
        </header>

        <div className="builder-billed">
          <div>
            <p className="builder-label">Billed to</p>
            {clientPicker}
            <input
              className="builder-field mt-2 font-semibold text-[#0F172A]"
              maxLength={INVOICE_LIMITS.name}
              value={invoice.customer.name}
              onChange={(event) =>
                dispatch({
                  type: "patchCustomer",
                  patch: { name: event.target.value },
                })
              }
              placeholder="Client Company"
              aria-label="Client name"
            />
            <textarea
              className="builder-field builder-field--area builder-field--muted mt-1"
              rows={2}
              maxLength={INVOICE_LIMITS.address}
              value={invoice.customer.address}
              onChange={(event) =>
                dispatch({
                  type: "patchCustomer",
                  patch: { address: event.target.value },
                })
              }
              onInput={autoGrow}
              placeholder="Client Address"
              aria-label="Client address"
            />
            <input
              className={cn(
                "builder-field builder-field--muted",
                errors.customerEmail && "builder-field--invalid",
              )}
              type="email"
              maxLength={INVOICE_LIMITS.email}
              aria-invalid={errors.customerEmail ? true : undefined}
              aria-describedby={
                errors.customerEmail ? "builder-err-client-email" : undefined
              }
              value={invoice.customer.email}
              onChange={(event) =>
                dispatch({
                  type: "patchCustomer",
                  patch: { email: event.target.value },
                })
              }
              placeholder="client@email.com"
              aria-label="Client email"
            />
            <FieldIssue
              id="builder-err-client-email"
              message={errors.customerEmail}
            />
          </div>

          <div className="builder-billed-dates">
            <div>
              <p className="builder-label">Issue date</p>
              <div className="builder-date-field mt-2">
                <input
                  className="builder-field builder-date-input font-medium text-[#0F172A]"
                  type="date"
                  value={invoice.issueDate}
                  onChange={(event) => changeIssueDate(event.target.value)}
                  aria-label="Issue date"
                />
                <Calendar className="builder-date-icon no-print" aria-hidden />
              </div>
            </div>
            <div>
              <p className="builder-label">Due date</p>
              <div className="builder-date-field mt-2">
                <input
                  className={cn(
                    "builder-field builder-date-input font-medium text-[#0F172A]",
                    errors.dueDate && "builder-field--invalid",
                  )}
                  type="date"
                  min={invoice.issueDate || undefined}
                  aria-invalid={errors.dueDate ? true : undefined}
                  aria-describedby={
                    errors.dueDate ? "builder-err-due-date" : undefined
                  }
                  value={invoice.dueDate}
                  onChange={(event) => changeDueDate(event.target.value)}
                  aria-label="Due date"
                />
                <Calendar className="builder-date-icon no-print" aria-hidden />
              </div>
              <FieldIssue id="builder-err-due-date" message={errors.dueDate} />
            </div>
            <div>
              <p className="builder-label">Payment terms</p>
              <select
                className="builder-field builder-terms-select mt-2 font-medium text-[#0F172A]"
                value={invoice.paymentTermsDays}
                onChange={(event) =>
                  applyPaymentTerms(
                    event.target.value === "custom"
                      ? "custom"
                      : (Number(event.target.value) as PaymentTermsChoice),
                  )
                }
                aria-label="Payment terms"
              >
                {PAYMENT_TERMS_OPTIONS.map((opt) => (
                  <option key={opt.days} value={opt.days}>
                    {opt.label}
                  </option>
                ))}
                {/* Shown as the real gap so the PDF reads "45 days", not "Custom". */}
                <option value="custom">{customTermsLabel}</option>
              </select>
            </div>
          </div>
        </div>

        <table className="builder-table">
          <colgroup>
            <col className="builder-col-desc" />
            <col className="builder-col-qty" />
            <col className="builder-col-price" />
            <col className="builder-col-discount" />
            <col className="builder-col-vat" />
            <col className="builder-col-total" />
            <col className="builder-col-remove no-print" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="builder-col-desc">
                Description
              </th>
              <th scope="col" className="num builder-col-qty">
                Qty
              </th>
              <th scope="col" className="num builder-col-price">
                Price
              </th>
              <th scope="col" className="num builder-col-discount">
                Discount
              </th>
              <th scope="col" className="num builder-col-vat">
                VAT %
              </th>
              <th scope="col" className="num builder-col-total">
                Total
              </th>
              <th scope="col" className="no-print builder-col-remove">
                <span className="sr-only">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, index) => {
              const calculated = calculatedItems[index];
              const discountType = resolveDiscountType(item.discountType);
              const discountIsPercent = discountType === "percent";
              const lineTotalText = formatInvoiceCurrency(
                calculated?.lineTotal ?? 0,
                invoice.currency,
              );

              return (
                <tr key={item.id} className="builder-item-row">
                  <td className="builder-col-desc" data-label="Description">
                    <textarea
                      className="builder-field builder-field--area"
                      rows={1}
                      maxLength={INVOICE_LIMITS.itemDescription}
                      value={item.description}
                      onChange={(event) =>
                        dispatch({
                          type: "patchItem",
                          id: item.id,
                          patch: { description: event.target.value },
                        })
                      }
                      onInput={autoGrow}
                      placeholder="Service or Product"
                      aria-label="Description"
                    />
                    <CharCount
                      value={item.description}
                      max={INVOICE_LIMITS.itemDescription}
                    />
                  </td>
                  <td className="num builder-col-qty" data-label="Qty">
                    <LineItemPlainNumberInput
                      value={item.quantity}
                      max={INVOICE_LIMITS.maxQuantity}
                      ariaLabel="Quantity"
                      className="text-[#0F172A]"
                      onCommit={(quantity) =>
                        dispatch({
                          type: "patchItem",
                          id: item.id,
                          patch: { quantity },
                        })
                      }
                    />
                  </td>
                  <td className="num builder-col-price" data-label="Price">
                    <LineItemMoneyInput
                      value={item.unitPrice}
                      ariaLabel="Price"
                      className="text-[#0F172A]"
                      onCommit={(unitPrice) =>
                        dispatch({
                          type: "patchItem",
                          id: item.id,
                          patch: { unitPrice },
                        })
                      }
                    />
                  </td>
                  <td
                    className="num builder-col-discount"
                    data-label="Discount"
                  >
                    <div className="builder-discount-compound">
                      {discountIsPercent ? (
                        <LineItemPlainNumberInput
                          value={item.discountRate}
                          max={100}
                          ariaLabel="Discount percent"
                          className="builder-discount-value text-[#0F172A]"
                          onCommit={(discountRate) =>
                            dispatch({
                              type: "patchItem",
                              id: item.id,
                              patch: { discountRate },
                            })
                          }
                        />
                      ) : (
                        <LineItemMoneyInput
                          value={item.discountRate}
                          ariaLabel="Discount amount"
                          className="builder-discount-value text-[#0F172A]"
                          onCommit={(discountRate) =>
                            dispatch({
                              type: "patchItem",
                              id: item.id,
                              patch: { discountRate },
                            })
                          }
                        />
                      )}
                      <button
                        type="button"
                        className="builder-discount-suffix"
                        aria-pressed={discountIsPercent}
                        aria-label={
                          discountIsPercent
                            ? "Discount type: percent, press to switch to pounds"
                            : "Discount type: pounds, press to switch to percent"
                        }
                        onClick={() =>
                          dispatch({
                            type: "patchItem",
                            id: item.id,
                            patch: {
                              discountType: discountIsPercent
                                ? "fixed"
                                : "percent",
                              discountRate: discountIsPercent
                                ? item.discountRate
                                : Math.min(100, item.discountRate),
                            },
                          })
                        }
                      >
                        {discountIsPercent ? "%" : currencySymbol}
                      </button>
                    </div>
                  </td>
                  <td className="num builder-col-vat" data-label="VAT %">
                    <LineItemPlainNumberInput
                      value={item.vatRate}
                      min={0}
                      max={100}
                      ariaLabel="VAT percent"
                      className="text-[#0F172A]"
                      onCommit={(vatRate) =>
                        dispatch({
                          type: "patchItem",
                          id: item.id,
                          patch: { vatRate },
                        })
                      }
                    />
                  </td>
                  <LineTotalCell text={lineTotalText} />
                  <td className="no-print builder-col-remove">
                    <button
                      type="button"
                      className="builder-row-remove inline-flex h-7 w-7 items-center justify-center rounded text-[#94A3B8] hover:bg-red-50 hover:text-red-600"
                      onClick={() =>
                        dispatch({ type: "removeItem", id: item.id })
                      }
                      disabled={invoice.items.length <= 1}
                      aria-label="Remove line"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="no-print mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="builder-add-item clay"
            onClick={() => dispatch({ type: "addItem" })}
            disabled={invoice.items.length >= INVOICE_LIMITS.maxLineItems}
            title={
              invoice.items.length >= INVOICE_LIMITS.maxLineItems
                ? `Up to ${INVOICE_LIMITS.maxLineItems} items per invoice`
                : undefined
            }
          >
            <Plus className="builder-add-item-icon" aria-hidden />
            Add Item
          </button>
          {invoice.items.length < INVOICE_LIMITS.maxLineItems
            ? servicePicker
            : null}
        </div>

        <dl className="builder-totals">
          <div className="builder-total-row">
            <dt className="builder-total-row-label">Subtotal</dt>
            <dd className="builder-total-row-value">
              <FitAmount
                className="builder-total-value tabular-nums text-[#0F172A]"
                text={formatInvoiceCurrency(
                  breakdown.subtotal,
                  invoice.currency,
                )}
                sizes={[15, 14, 13, 12]}
              />
            </dd>
          </div>
          {breakdown.discount > 0 ? (
            <div className="builder-total-row">
              <dt className="builder-total-row-label">Discount</dt>
              <dd className="builder-total-row-value">
                <FitAmount
                  className="builder-total-value builder-total-discount tabular-nums"
                  text={`-${formatInvoiceCurrency(breakdown.discount, invoice.currency)}`}
                  sizes={[15, 14, 13, 12]}
                />
              </dd>
            </div>
          ) : null}
          {breakdown.vatLines.map((line) => (
            <div key={line.rate} className="builder-total-row">
              <dt className="builder-total-row-label">VAT ({line.rate}%)</dt>
              <dd className="builder-total-row-value">
                <FitAmount
                  className="builder-total-value builder-total-vat tabular-nums"
                  text={`+${formatInvoiceCurrency(line.amount, invoice.currency)}`}
                  sizes={[15, 14, 13, 12]}
                />
              </dd>
            </div>
          ))}
          {/* dt/dd like the rows above, so screen readers get a valid list. */}
          <div className="builder-total-final">
            <dt className="builder-total-final-row1">
              <span className="builder-total-due-label">Total due</span>
              <div className="builder-currency-compact">
                <span className="builder-currency-compact-code" aria-hidden>
                  {invoice.currency}
                </span>
                {currencySelect}
                <span className="builder-currency-print">
                  {invoice.currency}
                </span>
              </div>
            </dt>
            <dd className="builder-total-final-row2">
              <FitAmount
                className="builder-total-final-amount tabular-nums"
                text={formatTotalAmountText(totals.total, invoice.currency)}
              />
            </dd>
          </div>
        </dl>

        <section
          className={cn(
            "builder-section builder-notes",
            notesEmpty && "builder-empty-print",
          )}
        >
          <h2 className="builder-section-title">Notes</h2>
          <textarea
            className="builder-field builder-field--area builder-field--muted mt-1.5"
            rows={1}
            maxLength={INVOICE_LIMITS.notes}
            value={invoice.notes}
            onChange={(event) =>
              dispatch({
                type: "patch",
                patch: { notes: event.target.value },
              })
            }
            onInput={autoGrow}
            placeholder="Thank you for your business!"
            aria-label="Notes"
          />
          <CharCount value={invoice.notes} max={INVOICE_LIMITS.notes} />
        </section>

        <section
          className={cn(
            "builder-section builder-payment",
            !paymentFilled && "builder-empty-print",
          )}
        >
          <h2 className="builder-section-title">Payment details</h2>
          <div className="builder-payment-grid">
            <label className="builder-payment-cell">
              <span className="builder-payment-label">Account Holder</span>
              <input
                className="builder-field builder-field--muted"
                maxLength={INVOICE_LIMITS.accountHolder}
                value={invoice.payment.accountHolder}
                onChange={(event) =>
                  dispatch({
                    type: "patchPayment",
                    patch: { accountHolder: event.target.value },
                  })
                }
                placeholder="e.g. John Doe"
                aria-label="Account Holder"
              />
            </label>
            <label className="builder-payment-cell">
              <span className="builder-payment-label">Bank Name</span>
              <input
                className="builder-field builder-field--muted"
                maxLength={INVOICE_LIMITS.bankName}
                value={invoice.payment.bankName}
                onChange={(event) =>
                  dispatch({
                    type: "patchPayment",
                    patch: { bankName: event.target.value },
                  })
                }
                placeholder="e.g. Global Bank"
                aria-label="Bank Name"
              />
            </label>
            <label className="builder-payment-cell">
              <span className="builder-payment-label">Account/IBAN</span>
              <input
                className="builder-field builder-field--muted"
                maxLength={INVOICE_LIMITS.accountIban}
                value={invoice.payment.accountIban}
                onChange={(event) =>
                  dispatch({
                    type: "patchPayment",
                    patch: {
                      accountIban: sanitizeAlphanumeric(
                        event.target.value,
                        INVOICE_LIMITS.accountIban,
                      ),
                    },
                  })
                }
                placeholder="e.g. 12345678"
                aria-label="Account/IBAN"
              />
            </label>
            <label className="builder-payment-cell">
              <span className="builder-payment-label">Sort Code/SWIFT</span>
              <input
                className="builder-field builder-field--muted"
                maxLength={INVOICE_LIMITS.sortSwift}
                value={invoice.payment.sortSwift}
                onChange={(event) =>
                  dispatch({
                    type: "patchPayment",
                    patch: { sortSwift: sanitizeSortSwift(event.target.value) },
                  })
                }
                placeholder="e.g. 12-34-56"
                aria-label="Sort Code/SWIFT"
              />
            </label>
          </div>
        </section>

        <section
          className={cn(
            "builder-section builder-terms",
            !termsFilled && "builder-empty-print",
          )}
        >
          <h2 className="builder-section-title">Terms</h2>
          <textarea
            className="builder-field builder-field--area builder-field--muted mt-1.5"
            rows={2}
            maxLength={INVOICE_LIMITS.terms}
            value={invoice.terms}
            onChange={(event) =>
              dispatch({
                type: "patch",
                patch: { terms: event.target.value },
              })
            }
            onInput={autoGrow}
            placeholder="e.g. Payment due within 30 days of the invoice date"
            aria-label="Terms"
          />
          <CharCount value={invoice.terms} max={INVOICE_LIMITS.terms} />
        </section>

        {footerVisible ? (
          <footer className="builder-sheet-footer">
            <p>
              {[
                invoice.business.name.trim(),
                invoice.business.email.trim(),
                invoice.invoiceNumber.trim(),
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </footer>
        ) : null}
      </div>
    </article>
  );
}
