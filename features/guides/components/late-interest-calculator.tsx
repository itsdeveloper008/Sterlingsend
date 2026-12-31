"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";

/** £1,234,567.89, the same way the invoice shows money. */
const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

/**
 * Bank of England Bank Rate on each reference day (31 December and 30 June).
 * Add the next row when a new six-month period starts.
 */
const REFERENCE_RATES: Record<string, number> = {
  "2023-12-31": 5.25,
  "2024-06-30": 5.25,
  "2024-12-31": 4.75,
  "2025-06-30": 4.25,
  "2025-12-31": 3.75,
  "2026-06-30": 3.75,
  "2026-12-31": 4.0,
};

/**
 * England, Wales and NI rule: late 1 Jan–30 Jun uses the rate on the
 * 31 December before; late 1 Jul–31 Dec uses the rate on 30 June.
 */
export function referenceRateFor(lateDate: string) {
  const m = /^(\d{4})-(\d{2})-\d{2}$/.exec(lateDate);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = month <= 6 ? `${year - 1}-12-31` : `${year}-06-30`;
  const rate = REFERENCE_RATES[day];
  return { day, rate: rate ?? null };
}

function formatUkDate(iso: string) {
  const [y, mo, d] = iso.split("-");
  return `${d}/${mo}/${y}`;
}

function daysAgoIso(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

/** Statutory interest is BoE base rate + 8% (Late Payment Act). */
export function LateInterestCalculator() {
  const [principal, setPrincipal] = useState("1000");
  const [daysLate, setDaysLate] = useState("30");
  const [lateDate, setLateDate] = useState("");
  const [baseRate, setBaseRate] = useState("");
  const [copied, setCopied] = useState(false);

  // Set after mount so the server and browser render the same date.
  useEffect(() => {
    setLateDate(daysAgoIso(30));
  }, []);

  const reference = lateDate ? referenceRateFor(lateDate) : null;

  // The date picks the rate; the rate box stays editable for other cases.
  // An unknown period clears the box, so an old rate is never reused.
  const referenceDay = reference?.day;
  const referenceRate = reference?.rate;
  useEffect(() => {
    if (!referenceDay) return;
    setBaseRate(referenceRate != null ? referenceRate.toFixed(2) : "");
  }, [referenceDay, referenceRate]);

  const result = useMemo(() => {
    const p = Number.parseFloat(principal.replace(/,/g, ""));
    const d = Number.parseInt(daysLate, 10);
    const b = Number.parseFloat(baseRate.replace(/,/g, ""));
    if (![p, d, b].every((n) => Number.isFinite(n)) || b < 0) return null;
    // Nothing is owed on a £0 debt or one that is not yet late.
    if (p <= 0 || d <= 0) return { empty: true as const };
    const annualRate = (b + 8) / 100;
    const interest = p * annualRate * (d / 365);
    // Fixed compensation bands (1998 Act, as commonly summarised)
    let compensation = 40;
    if (p >= 1000 && p <= 9999.99) compensation = 70;
    if (p >= 10000) compensation = 100;
    return {
      empty: false as const,
      interest,
      compensation,
      total: interest + compensation,
      annualRate: b + 8,
    };
  }, [principal, daysLate, baseRate]);

  const claim = result && !result.empty ? result : null;

  async function copyResult() {
    if (!claim) return;
    const text = `Interest ${gbp.format(claim.interest)} (${claim.annualRate}% a year for ${daysLate} days); fixed compensation ${gbp.format(claim.compensation)}; total ${gbp.format(claim.total)}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="mt-10 space-y-5 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
      <label className="block text-sm font-medium">
        Invoice amount (£)
        <input
          className="mt-1.5 w-full rounded-md border border-[var(--border)] bg-white px-3 py-2"
          value={principal}
          onChange={(e) => setPrincipal(e.target.value)}
          inputMode="decimal"
        />
      </label>
      <label className="block text-sm font-medium">
        Date the payment became late
        <input
          type="date"
          className="mt-1.5 w-full rounded-md border border-[var(--border)] bg-white px-3 py-2"
          value={lateDate}
          onChange={(e) => setLateDate(e.target.value)}
        />
      </label>
      <label className="block text-sm font-medium">
        Days overdue
        <input
          className="mt-1.5 w-full rounded-md border border-[var(--border)] bg-white px-3 py-2"
          value={daysLate}
          onChange={(e) => setDaysLate(e.target.value)}
          inputMode="numeric"
        />
      </label>
      <label className="block text-sm font-medium">
        Bank of England base rate (%)
        <input
          className="mt-1.5 w-full rounded-md border border-[var(--border)] bg-white px-3 py-2"
          value={baseRate}
          onChange={(e) => setBaseRate(e.target.value)}
          inputMode="decimal"
        />
      </label>
      <p className="text-sm text-[var(--secondary-text)]" aria-live="polite">
        {reference?.rate != null
          ? `For a debt that became late on ${formatUkDate(lateDate)}, the rate is the Bank of England rate on ${formatUkDate(reference.day)}: ${reference.rate.toFixed(2)}%. Statutory interest is this rate plus 8 percentage points.`
          : reference
            ? `We do not have the rate for ${formatUkDate(reference.day)}. Enter the Bank of England rate on that date.`
            : "Enter the date the payment became late, and we will fill in the rate that applies."}{" "}
        This follows the rule for England, Wales and Northern Ireland. Confirm
        on{" "}
        <a
          className="underline underline-offset-2"
          href="https://www.gov.uk/late-commercial-payments-interest-debt-recovery"
          rel="noopener noreferrer"
          target="_blank"
        >
          GOV.UK late commercial payments
        </a>
        .
      </p>
      {claim ? (
        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-[var(--secondary-text)]">Interest</dt>
            <dd className="text-lg font-semibold tabular-nums">
              {gbp.format(claim.interest)}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--secondary-text)]">Fixed compensation</dt>
            <dd className="text-lg font-semibold tabular-nums">
              {gbp.format(claim.compensation)}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--secondary-text)]">Total claim</dt>
            <dd className="text-lg font-semibold tabular-nums">
              {gbp.format(claim.total)}
            </dd>
          </div>
        </dl>
      ) : result?.empty ? (
        <p className="text-sm text-[var(--secondary-text)]" role="status">
          There is nothing to claim yet. Enter an invoice amount and days
          overdue above 0.
        </p>
      ) : null}
      <Button type="button" variant="outline" onClick={() => void copyResult()} disabled={!claim}>
        {copied ? "Copied" : "Copy result"}
      </Button>
    </div>
  );
}
