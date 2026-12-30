"use client";

import { Copy, Loader2, Mail, MessageCircle, Share2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  canShareFile,
  emailShareUrl,
  whatsappShareUrl,
  type InvoiceShareMessage,
} from "@/features/invoice-builder/lib/share";

function saveFile(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * The PDF is built before this opens, so "Share PDF" calls navigator.share
 * straight from its own tap; Safari rejects a share started after slow async work.
 */
export function ShareInvoiceDialog({
  open,
  onOpenChange,
  file,
  message,
  customerEmail,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Null while the PDF is still being generated. */
  file: File | null;
  message: InvoiceShareMessage;
  customerEmail: string;
}) {
  const nativeShare = file ? canShareFile(file) : false;

  async function shareNative() {
    if (!file) return;
    try {
      await navigator.share({
        files: [file],
        title: message.subject,
        text: message.body,
      });
      onOpenChange(false);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("[share-invoice]", error);
      toast.error("Couldn't open sharing. Try WhatsApp or Email below.");
    }
  }

  function openWith(url: string, app: string) {
    if (!file) return;
    saveFile(file);
    // mailto: in a new tab leaves a blank tab behind on desktop browsers.
    if (url.startsWith("mailto:")) window.location.href = url;
    else window.open(url, "_blank", "noopener");
    toast.success(`PDF downloaded. Attach ${file.name} in ${app}.`);
    onOpenChange(false);
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message.body);
      toast.success("Message copied");
    } catch {
      toast.error("Couldn't copy the message");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="share-invoice-dialog w-full max-w-sm">
        <DialogHeader>
          <DialogTitle>Share invoice</DialogTitle>
          <DialogDescription>
            {file
              ? `Send ${file.name} to your client.`
              : "Preparing your PDF…"}
          </DialogDescription>
        </DialogHeader>

        {file ? (
          <div className="share-invoice-options">
            {nativeShare ? (
              <button
                type="button"
                className="inv-panel-btn-primary clay-teal share-invoice-option"
                onClick={() => void shareNative()}
              >
                <Share2 className="h-4 w-4" aria-hidden />
                <span className="share-invoice-option-text">
                  Share PDF
                  <small>WhatsApp, Mail, Messages, Drive and more</small>
                </span>
              </button>
            ) : null}
            <button
              type="button"
              className="inv-panel-btn-outline clay share-invoice-option"
              onClick={() => openWith(whatsappShareUrl(message), "WhatsApp")}
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              <span className="share-invoice-option-text">
                WhatsApp
                <small>Opens a message; attach the downloaded PDF</small>
              </span>
            </button>
            <button
              type="button"
              className="inv-panel-btn-outline clay share-invoice-option"
              onClick={() =>
                openWith(emailShareUrl(message, customerEmail), "your email")
              }
            >
              <Mail className="h-4 w-4" aria-hidden />
              <span className="share-invoice-option-text">
                Email
                <small>
                  {customerEmail.trim()
                    ? `To ${customerEmail.trim()}; attach the downloaded PDF`
                    : "Opens your email app; attach the downloaded PDF"}
                </small>
              </span>
            </button>
            <button
              type="button"
              className="inv-panel-btn-outline clay share-invoice-option"
              onClick={() => void copyMessage()}
            >
              <Copy className="h-4 w-4" aria-hidden />
              <span className="share-invoice-option-text">Copy message</span>
            </button>
          </div>
        ) : (
          <div className="flex justify-center py-6" role="status">
            <Loader2 className="h-6 w-6 animate-spin text-[#0B7480]" aria-hidden />
            <span className="sr-only">Preparing your PDF</span>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
