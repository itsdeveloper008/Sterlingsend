"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { HistoryDisplayStatus } from "@/features/invoices/lib/display-status";

/** Passed to Select so the closed box shows "All statuses", not "all". */
const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
] as const;

export function InvoiceStatusFilter({
  value,
  onChange,
}: {
  value: HistoryDisplayStatus | "all";
  onChange: (value: HistoryDisplayStatus | "all") => void;
}) {
  return (
    <Select
      items={STATUS_OPTIONS}
      value={value}
      onValueChange={(next) =>
        onChange(next as HistoryDisplayStatus | "all")
      }
    >
      <SelectTrigger className="w-[180px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUS_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
