"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/form-field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { sendInvoiceEmailAction } from "@/actions/email.actions";
import {
  INVOICE_LIMITS,
  isValidEmail,
} from "@/lib/validations/invoice-limits";
import type { SerializedInvoice } from "@/features/invoices/lib/format";

export function EmailInvoiceDialog({
  invoice,
  open,
  onOpenChange,
  onSent,
}: {
  invoice: SerializedInvoice;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSent?: () => void;
}) {
  const [to, setTo] = useState(invoice.clientEmail ?? "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!isValidEmail(to)) {
      setError("Enter a valid email");
      return;
    }
    setSending(true);
    const result = await sendInvoiceEmailAction(invoice.id, { to, message });
    setSending(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success(`Invoice emailed to ${result.data.to}`);
    onOpenChange(false);
    onSent?.();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Email invoice {invoice.invoiceNumber}</DialogTitle>
          <DialogDescription>
            Your client gets a link to view and pay the invoice online. Replies
            come to your business email.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-3" onSubmit={handleSubmit} noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="email-to">To</Label>
            <Input
              id="email-to"
              type="email"
              value={to}
              maxLength={INVOICE_LIMITS.email}
              onChange={(event) => {
                setTo(event.target.value);
                setError(undefined);
              }}
              aria-invalid={error ? true : undefined}
              placeholder="client@email.com"
              autoFocus
            />
            <FieldError message={error} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email-message">Message (optional)</Label>
            <Textarea
              id="email-message"
              value={message}
              maxLength={INVOICE_LIMITS.emailMessage}
              onChange={(event) => setMessage(event.target.value)}
              rows={4}
              placeholder={`Hi ${invoice.clientName}, please find your invoice below.`}
            />
            <p className="text-right text-xs text-muted-foreground tabular-nums">
              {message.length} / {INVOICE_LIMITS.emailMessage}
            </p>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={sending}>
              <Mail className="mr-2 h-4 w-4" />
              {sending ? "Sending..." : "Send email"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
