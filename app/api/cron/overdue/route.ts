import { NextResponse } from "next/server";
import { invoiceService } from "@/services/invoice.service";

/**
 * Daily sweep (vercel.json cron): sent/viewed invoices past their due date
 * become `overdue`. Vercel sends `Authorization: Bearer $CRON_SECRET`.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const updated = await invoiceService.markOverdueInvoices();
    return NextResponse.json({ updated });
  } catch (error) {
    console.error("[cron/overdue]", error);
    return NextResponse.json({ error: "Sweep failed" }, { status: 500 });
  }
}
