"use client";

import { getInvoicePdfFilename } from "@/pdf/utils/filename";
import type { BuilderInvoice } from "@/features/invoice-builder/types";

/**
 * Capture the live builder sheet so Download PDF matches what the user sees
 * (layout, colour, sidebar, totals) — same document as Print.
 */
async function captureBuilderSheet(invoice: BuilderInvoice, save: boolean) {
  const card = document.querySelector(
    "[data-invoice-builder-card]",
  ) as HTMLElement | null;

  if (!card) {
    throw new Error("Invoice sheet not found on the page");
  }

  document.body.classList.add("builder-pdf-export");
  try {
    // Let hide-chrome styles apply before clone/capture
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
    // html2canvas + jsPDF are large, so they load on first Download/Share
    // instead of with the page.
    const { downloadInvoicePdf } = await import("@/pdf/utils/download");
    return await downloadInvoicePdf(card, invoice.invoiceNumber || "invoice", {
      save,
    });
  } finally {
    document.body.classList.remove("builder-pdf-export");
  }
}

export async function downloadBuilderInvoicePdf(invoice: BuilderInvoice) {
  await captureBuilderSheet(invoice, true);
}

/** Same PDF as Download, returned as a File for the Web Share API. */
export async function buildBuilderInvoicePdfFile(invoice: BuilderInvoice) {
  const { blob } = await captureBuilderSheet(invoice, false);
  return new File([blob], getInvoicePdfFilename(invoice.invoiceNumber), {
    type: "application/pdf",
  });
}
