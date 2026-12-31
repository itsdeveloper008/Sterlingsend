"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { EditableInvoiceCard } from "@/features/invoice-builder/components/editable-invoice-card";
import { pdfDocumentToBuilder } from "@/pdf/utils/pdf-document-to-builder";
import type { InvoicePdfDocument } from "@/pdf/types";
import type { BuilderInvoiceAction } from "@/features/invoice-builder/types";
import { printInvoicePdf } from "@/pdf/utils/print";
import "@/features/invoice-builder/styles/invoice-builder.css";

/**
 * Width the read-only sheet is laid out at. Narrower screens scale this
 * desktop layout down (like a PDF viewer) instead of reflowing it into the
 * editor's stacked mobile form. Matches the builder card's max-width.
 */
const SHEET_LAYOUT_WIDTH_PX = 780;

/**
 * Read-only live sheet used by History PDF, guest preview, and public pages
 * so Download / Print match the builder renderer.
 */
export function InvoiceSheetPreview({
  document: pdfDocument,
  sheetRef,
}: {
  document: InvoicePdfDocument;
  sheetRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const invoice = pdfDocumentToBuilder(pdfDocument);
  const localRef = useRef<HTMLDivElement>(null);
  const noopDispatch = useCallback((_: BuilderInvoiceAction) => {}, []);
  const fitRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ scale: number; height: number } | null>(
    null,
  );

  useLayoutEffect(() => {
    const outer = localRef.current;
    const inner = fitRef.current;
    if (!outer || !inner) return;
    const measure = () => {
      const available = outer.clientWidth;
      if (available >= SHEET_LAYOUT_WIDTH_PX) {
        setFit(null);
        return;
      }
      const scale = available / SHEET_LAYOUT_WIDTH_PX;
      setFit({ scale, height: inner.offsetHeight * scale });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(outer);
    observer.observe(inner);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={(node) => {
        (localRef as React.MutableRefObject<HTMLDivElement | null>).current =
          node;
        if (sheetRef && "current" in sheetRef) {
          (sheetRef as React.MutableRefObject<HTMLDivElement | null>).current =
            node;
        }
      }}
      className="invoice-sheet-preview ss-calm-zone"
      data-invoice-sheet-preview
      data-scaled={fit ? "" : undefined}
      style={fit ? { height: fit.height } : undefined}
    >
      <div
        ref={fitRef}
        className="invoice-sheet-preview-fit"
        style={
          fit
            ? {
                width: SHEET_LAYOUT_WIDTH_PX,
                transform: `scale(${fit.scale})`,
              }
            : undefined
        }
      >
        <EditableInvoiceCard
          invoice={invoice}
          dispatch={noopDispatch}
          onLogoFile={() => {}}
          className="builder-card--readonly pointer-events-none"
        />
      </div>
    </div>
  );
}

export async function downloadSheetPreviewPdf(
  root: HTMLElement,
  invoiceNumber: string,
) {
  const card = root.querySelector(
    "[data-invoice-builder-card]",
  ) as HTMLElement | null;
  if (!card) throw new Error("Invoice sheet not found");
  document.body.classList.add("builder-pdf-export");
  try {
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
    // Loaded on demand: html2canvas + jsPDF are large.
    const { downloadInvoicePdf } = await import("@/pdf/utils/download");
    return await downloadInvoicePdf(card, invoiceNumber);
  } finally {
    document.body.classList.remove("builder-pdf-export");
  }
}

export function printSheetPreview() {
  printInvoicePdf();
}
