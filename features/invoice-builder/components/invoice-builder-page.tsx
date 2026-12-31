"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  ChevronDown,
  Download,
  Loader2,
  MoreHorizontal,
  Plus,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/shell";
import { SiteSearchBridge } from "@/components/shell/site-search-bridge";
import { EditableInvoiceCard } from "@/features/invoice-builder/components/editable-invoice-card";
import { InvoiceSheetScroller } from "@/features/invoice-builder/components/invoice-sheet-scroller";
import {
  InvoiceOptionsPanel,
  type SaveStatus,
} from "@/features/invoice-builder/components/invoice-options-panel";
import dynamic from "next/dynamic";
import { UnsavedChangesGuard } from "@/features/invoice-builder/components/unsaved-changes-guard";
import { useInvoiceBuilder } from "@/features/invoice-builder/hooks/use-invoice-builder";
import { writeSessionTemplateId } from "@/lib/template-preference";
import { writeSessionAccent } from "@/lib/invoice-accent";
import {
  getCurrenciesForSelect,
  getCurrencySymbol,
  isCurrencyCode,
} from "@/config/currencies";
import { useAuth } from "@/hooks/use-auth";
import {
  readBuilderDraftOwner,
  writeBuilderDraftOwner,
} from "@/features/invoice-builder/lib/storage";
import { routes } from "@/config/routes";
import {
  builderToSavePayload,
  invoiceDocToBuilder,
} from "@/features/invoice-builder/lib/map-builder-to-invoice";
import {
  clearPendingInvoice,
  readPendingInvoice,
  shouldReturnToBuilderAfterAuth,
  stashPendingInvoice,
} from "@/features/invoice-builder/lib/pending-invoice";
import {
  saveBuilderInvoiceAction,
  suggestNextInvoiceNumberAction,
} from "@/actions/builder-invoice.actions";
import type { SerializedInvoice } from "@/features/invoices/lib/format";
import { listClientsAction } from "@/actions/client.actions";
import {
  listSavedServicesAction,
  type SavedServiceItem,
} from "@/actions/saved-service.actions";
import type { ClientSummary } from "@/features/clients/lib/clients";
import { formatInvoiceCurrency } from "@/features/invoices/lib/format";
import {
  createDefaultBuilderInvoice,
  paymentTermsForDates,
} from "@/features/invoice-builder/lib/defaults";
import {
  firstBuilderError,
  getBuilderExportIssues,
  getBuilderFieldErrors,
} from "@/features/invoice-builder/lib/validation";
import type { InvoiceStamp } from "@/features/invoice-builder/lib/stamps";
import type { BuilderInvoice } from "@/features/invoice-builder/types";
import {
  buildBuilderInvoicePdfFile,
  downloadBuilderInvoicePdf,
} from "@/pdf/utils/download-builder-with-template";
import { buildInvoiceShareMessage } from "@/features/invoice-builder/lib/share";
import { ShareInvoiceDialog } from "@/features/invoice-builder/components/share-invoice-dialog";
import "@/features/invoice-builder/styles/invoice-builder.css";
import { readAuthHint } from "@/lib/auth-hint";
import { SkipLink } from "@/components/shell/skip-link";

const TemplatePickerDialog = dynamic(
  () =>
    import("@/features/invoice-builder/components/template-picker-dialog").then(
      (m) => ({ default: m.TemplatePickerDialog }),
    ),
  { ssr: false },
);

function downloadPdf(invoice: BuilderInvoice) {
  return downloadBuilderInvoicePdf(invoice);
}

function serializedToBuilder(doc: SerializedInvoice) {
  const base = createDefaultBuilderInvoice();
  const patch = invoiceDocToBuilder(doc);
  return {
    ...base,
    ...patch,
    customer: patch.customer ?? base.customer,
    business: { ...base.business, ...patch.business },
    payment: { ...base.payment, ...patch.payment },
    items: patch.items ?? base.items,
    templateId: patch.templateId ?? base.templateId,
    accent: patch.accent ?? base.accent,
    stamp: patch.stamp,
    paymentTermsDays: paymentTermsForDates(
      patch.issueDate ?? base.issueDate,
      patch.dueDate ?? base.dueDate,
    ),
  };
}

export function InvoiceBuilderPage({
  editId = null,
  initialInvoice = null,
  belowSheet = null,
}: {
  editId?: string | null;
  initialInvoice?: SerializedInvoice | null;
  /** Server-rendered content under the workspace (help text, links). */
  belowSheet?: ReactNode;
}) {
  const { user, loading: authLoading } = useAuth();
  const skipClearOnMount = Boolean(initialInvoice);
  const [savedId, setSavedId] = useState<string | null>(
    initialInvoice?.id ?? editId,
  );
  // Once saved to History the server copy is the draft: keeping a browser
  // copy too brought the invoice back on reload and saved it a second time.
  const { invoice, hydrated, dirty, dispatch, setLogoFromFile, resetInvoice } =
    useInvoiceBuilder({ skipClearOnMount, persistGuestDraft: !savedId });
  const [busy, setBusy] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [downloadConfirm, setDownloadConfirm] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareFile, setShareFile] = useState<File | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [showOnboardingPrompt, setShowOnboardingPrompt] = useState(false);
  const [showRestoredBanner, setShowRestoredBanner] = useState(false);
  const [stampRepositioning, setStampRepositioning] = useState(false);
  const [stampAnimate, setStampAnimate] = useState(false);
  const [clients, setClients] = useState<ClientSummary[]>([]);
  const [savedServices, setSavedServices] = useState<SavedServiceItem[]>([]);
  const [pickersLoading, setPickersLoading] = useState(false);
  const saveTimer = useRef<number | null>(null);
  const invoiceRef = useRef(invoice);
  invoiceRef.current = invoice;
  const hydratedEdit = useRef(false);
  const optionsSheetRef = useRef<HTMLDivElement>(null);

  const currencies = getCurrenciesForSelect();
  const isGuest = !authLoading && !user;
  const isLoggedIn = !authLoading && !!user;

  const persist = useCallback(
    async (reason: "manual" | "auto" | "download" | "print") => {
      if (!user) return false;
      const payload = builderToSavePayload(invoiceRef.current);
      // A blank invoice can still be downloaded or printed; it just isn't
      // saved to History until it has a client, so don't surface an error.
      if (!payload.clientName.trim()) {
        setSaveStatus("needs-client");
        if (reason === "manual") {
          toast.info(
            "Add a client name (Bill to) to save this invoice to History",
          );
        } else if (reason === "download" || reason === "print") {
          toast.warning(
            "Not saved to History: add a client name (Bill to) first.",
          );
        }
        return false;
      }
      const fieldError = firstBuilderError(
        getBuilderFieldErrors(invoiceRef.current),
      );
      if (fieldError) {
        setSaveStatus("invalid");
        if (reason !== "auto") {
          toast.error(`Not saved to History: ${fieldError}`);
        }
        return false;
      }
      setSaveStatus("saving");
      const result = await saveBuilderInvoiceAction(savedId, payload);
      if (!result.success) {
        setSaveStatus("error");
        if (
          reason === "manual" ||
          reason === "download" ||
          reason === "print"
        ) {
          toast.error(result.error);
        }
        return false;
      }
      setSavedId(result.data.id);
      // A reload now reopens this saved invoice instead of a new copy.
      if (!new URLSearchParams(window.location.search).get("edit")) {
        window.history.replaceState(
          null,
          "",
          `${routes.createInvoice}?edit=${encodeURIComponent(result.data.id)}`,
        );
      }
      // Only patch a changed number: every patch counts as an edit and would
      // schedule another autosave, looping forever.
      if (result.data.invoiceNumber !== invoiceRef.current.invoiceNumber) {
        dispatch({
          type: "patch",
          patch: { invoiceNumber: result.data.invoiceNumber },
        });
      }
      setSaveStatus("saved");
      if (reason === "manual") toast.success("Saved to History");
      if (result.suggestedOnboarding) {
        setShowOnboardingPrompt(true);
      }
      return true;
    },
    [dispatch, savedId, user],
  );

  useEffect(() => {
    if (hydratedEdit.current || !initialInvoice) return;
    hydratedEdit.current = true;
    dispatch({ type: "hydrate", invoice: serializedToBuilder(initialInvoice) });
  }, [initialInvoice, dispatch]);

  useEffect(() => {
    if (authLoading || !user) return;
    if (!shouldReturnToBuilderAfterAuth()) return;
    const pending = readPendingInvoice();
    clearPendingInvoice();
    if (!pending) return;
    dispatch({ type: "hydrate", invoice: pending });
    setShowRestoredBanner(true);
  }, [authLoading, user, dispatch]);

  // A draft left by another account on this browser must never show: start
  // blank, then claim the draft for whoever is signed in now.
  useEffect(() => {
    if (authLoading || initialInvoice) return;
    const owner = readBuilderDraftOwner();
    if (owner && owner !== user?.uid) resetInvoice();
    if (user) writeBuilderDraftOwner(user.uid);
  }, [authLoading, user, initialInvoice, resetInvoice]);

  useEffect(() => {
    if (authLoading || !user) return;
    // Reopened invoices only borrow Account details for empty fields (older
    // invoices did not keep the sender); new ones also get a number.
    const reopened = Boolean(initialInvoice);
    if (!reopened && (editId || savedId)) return;
    let cancelled = false;
    void (async () => {
      const result = await suggestNextInvoiceNumberAction();
      if (cancelled || !result.success) return;
      if (!reopened && invoiceRef.current.invoiceNumber === "INV-001") {
        dispatch({
          type: "patch",
          patch: { invoiceNumber: result.invoiceNumber },
        });
      }
      // Prefill the "from" block from Account, only where the sheet is still empty.
      const defaults = result.businessDefaults;
      if (!defaults) return;
      const current = invoiceRef.current;
      const pick = (typed: string, saved: string) => typed.trim() || saved;
      const paymentEmpty = !Object.values(current.payment).some((v) =>
        v.trim(),
      );
      const savedPayment = Object.values(defaults.payment).some((v) =>
        v.trim(),
      );
      const senderEmpty = !Object.values(current.business).some((v) =>
        v.trim(),
      );
      // A reopened invoice that kept its sender is left exactly as saved.
      if (reopened && !senderEmpty) {
        // Logos live on the Account, not on each invoice.
        if (!current.logoDataUrl && defaults.logoUrl) {
          dispatch({ type: "patch", patch: { logoDataUrl: defaults.logoUrl } });
        }
        return;
      }
      dispatch({
        type: "patch",
        patch: {
          business: {
            ...current.business,
            name: pick(current.business.name, defaults.name),
            address: pick(current.business.address, defaults.address),
            email: pick(current.business.email, defaults.email),
            phone: pick(current.business.phone, defaults.phone),
            vatNumber: pick(current.business.vatNumber, defaults.vatNumber),
          },
          ...(!current.logoDataUrl && defaults.logoUrl
            ? { logoDataUrl: defaults.logoUrl }
            : {}),
          ...(paymentEmpty && savedPayment
            ? { payment: defaults.payment, showPayment: true }
            : {}),
        },
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, editId, savedId, initialInvoice, dispatch]);

  // Saved clients + services for the pickers. `?client=` (from Customers)
  // fills Billed to on a fresh sheet. The server reads the session cookie
  // itself, so with the signed-in hint this starts without waiting for the
  // browser login check (that wait made the pickers appear seconds late).
  const fetchPickers = user
    ? true
    : authLoading
      ? typeof document !== "undefined" && readAuthHint()
      : false;
  useEffect(() => {
    if (!fetchPickers) {
      setPickersLoading(false);
      return;
    }
    let cancelled = false;
    setPickersLoading(true);
    void (async () => {
      const [clientResult, serviceResult] = await Promise.all([
        listClientsAction(),
        listSavedServicesAction(),
      ]);
      if (cancelled) return;
      setPickersLoading(false);
      if (serviceResult.success) setSavedServices(serviceResult.data);
      if (!clientResult.success) return;
      setClients(clientResult.data);
      const wanted = new URLSearchParams(window.location.search).get("client");
      const match = wanted
        ? clientResult.data.find((client) => client.key === wanted)
        : undefined;
      if (match && !invoiceRef.current.customer.name.trim()) {
        dispatch({
          type: "patchCustomer",
          patch: {
            name: match.name,
            email: match.email,
            address: match.address,
          },
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchPickers, dispatch]);

  useEffect(() => {
    if (!isLoggedIn || !savedId || !dirty) return;
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      void persist("auto");
    }, 1500);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [invoice, dirty, isLoggedIn, savedId, persist]);

  useEffect(() => {
    if (!optionsOpen) return;
    const prev = document.activeElement as HTMLElement | null;
    const root = optionsSheetRef.current;
    const focusable = root?.querySelector<HTMLElement>(
      "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
    );
    focusable?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOptionsOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [optionsOpen]);

  function goToLoginFromPrompt() {
    stashPendingInvoice(invoice);
    window.location.assign(
      `${routes.login}?redirect=${encodeURIComponent(routes.createInvoice)}`,
    );
  }

  function goToSignupFromPrompt() {
    stashPendingInvoice(invoice);
    window.location.assign(
      `${routes.signup}?redirect=${encodeURIComponent(routes.createInvoice)}`,
    );
  }

  /** Blocks export of an empty or invalid invoice and says what to fix. */
  function readyToExport() {
    const issues = getBuilderExportIssues(invoiceRef.current);
    if (issues.length === 0) return true;
    toast.error("Finish the invoice first", {
      id: "builder-export-issues",
      description: `Add ${issues.join(", ")}.`,
    });
    return false;
  }

  async function handleDownloadPdf() {
    if (!readyToExport()) return;
    try {
      setBusy(true);
      if (isLoggedIn) {
        await persist("download");
      }
      await downloadPdf(invoiceRef.current);
      toast.success("PDF downloaded");
      setDownloadConfirm(true);
      window.setTimeout(() => setDownloadConfirm(false), 4000);
    } catch (error) {
      console.error("[builder-pdf]", error);
      toast.error("Failed to generate PDF");
    } finally {
      setBusy(false);
    }
  }

  async function handleShare() {
    setOptionsOpen(false);
    if (!readyToExport()) return;
    setShareFile(null);
    setShareOpen(true);
    try {
      setBusy(true);
      if (isLoggedIn) {
        await persist("download");
      }
      setShareFile(await buildBuilderInvoicePdfFile(invoiceRef.current));
    } catch (error) {
      console.error("[builder-pdf]", error);
      toast.error("Failed to generate PDF");
      setShareOpen(false);
    } finally {
      setBusy(false);
    }
  }

  async function handlePrint() {
    if (!readyToExport()) return;
    if (isLoggedIn) {
      await persist("print");
    }
    window.print();
  }

  function handleSelectTemplate(templateId: string) {
    writeSessionTemplateId(templateId);
    dispatch({ type: "patch", patch: { templateId } });
  }

  function handleAccentChange(hex: string | undefined) {
    writeSessionAccent(hex);
    dispatch({ type: "patch", patch: { accent: hex } });
  }

  function handleStampChange(next: InvoiceStamp | undefined) {
    const prevType = invoice.stamp?.type;
    dispatch({ type: "patch", patch: { stamp: next } });
    if (next && next.type !== prevType) {
      setStampAnimate(true);
      window.setTimeout(() => setStampAnimate(false), 220);
    }
    if (!next) setStampRepositioning(false);
  }

  void hydrated;

  const currencySelect = (
    <select
      className="builder-currency-select builder-currency-select--compact no-print"
      value={invoice.currency}
      onChange={(event) => {
        const next = event.target.value;
        if (!isCurrencyCode(next)) return;
        dispatch({ type: "patch", patch: { currency: next } });
      }}
      aria-label="Currency"
      disabled={busy}
    >
      {currencies.map((c) => (
        <option key={c.code} value={c.code}>
          {c.code} ({getCurrencySymbol(c.code)})
        </option>
      ))}
    </select>
  );

  const clientPicker =
    clients.length > 0 ? (
      <select
        className="builder-client-picker no-print"
        value=""
        onChange={(event) => {
          const client = clients.find((c) => c.key === event.target.value);
          if (!client) return;
          dispatch({
            type: "patchCustomer",
            patch: {
              name: client.name,
              email: client.email,
              address: client.address,
            },
          });
        }}
        aria-label="Choose a saved client"
      >
        <option value="">Choose a saved client…</option>
        {clients.map((client) => (
          <option key={client.key} value={client.key}>
            {client.email ? `${client.name} (${client.email})` : client.name}
          </option>
        ))}
      </select>
    ) : pickersLoading ? (
      <select
        className="builder-client-picker no-print"
        disabled
        aria-label="Loading saved clients"
      >
        <option>Loading saved clients…</option>
      </select>
    ) : null;

  const servicePicker =
    savedServices.length > 0 ? (
      <span className="builder-service-picker-wrap">
        <Plus className="builder-service-picker-icon" aria-hidden />
        <ChevronDown className="builder-service-picker-chevron" aria-hidden />
        <select
          className="builder-service-picker clay"
          value=""
          onChange={(event) => {
            const service = savedServices.find(
              (s) => s.id === event.target.value,
            );
            if (!service) return;
            const description = service.description
              ? `${service.name}\n${service.description}`
              : service.name;
            dispatch({
              type: "addItem",
              item: {
                description: description.slice(0, 500),
                quantity: 1,
                unitPrice: service.unitPrice,
                vatRate: service.vatRate,
              },
            });
          }}
          aria-label="Add a saved service"
        >
          <option value="">Saved service</option>
          {savedServices.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name} ·{" "}
              {formatInvoiceCurrency(service.unitPrice, invoice.currency)}
            </option>
          ))}
        </select>
      </span>
    ) : pickersLoading ? (
      <span className="builder-service-picker-wrap">
        <Plus className="builder-service-picker-icon" aria-hidden />
        <ChevronDown className="builder-service-picker-chevron" aria-hidden />
        <select
          className="builder-service-picker clay"
          disabled
          aria-label="Loading saved services"
        >
          <option>Loading…</option>
        </select>
      </span>
    ) : null;

  const panelProps = {
    templateId: invoice.templateId,
    accent: invoice.accent,
    onAccentChange: handleAccentChange,
    stamp: invoice.stamp,
    repositioning: stampRepositioning,
    onStampChange: handleStampChange,
    onRepositionToggle: setStampRepositioning,
    onOpenTemplate: () => setPickerOpen(true),
    onPrint: () => void handlePrint(),
    onDownload: () => void handleDownloadPdf(),
    onShare: () => void handleShare(),
    busy,
    downloadConfirm,
    saveStatus,
    isGuest,
    isLoggedIn,
    onLogin: goToLoginFromPrompt,
    onSignup: goToSignupFromPrompt,
    onRetrySave: () => void persist("manual"),
    onSave: () => void persist("manual"),
  };

  return (
    <div className="builder-page ss-calm-zone">
      <SkipLink />
      <UnsavedChangesGuard dirty={dirty && !savedId} />
      <SiteHeader />
      <SiteSearchBridge />

      {/* Target of "Skip to content", and the page's main landmark. */}
      <main id="main">
        <div className="builder-intro no-print">
          <h1>Free UK VAT invoice generator</h1>
          <p>
            Fill it in, pick a template, download the PDF. No signup needed.
          </p>
        </div>

        <div className="builder-workspace">
          <div className="builder-workspace-sheet">
            {showRestoredBanner && isLoggedIn ? (
              <p
                className="no-print mb-4 rounded-[14px] border border-[#A5E9EB] bg-[#E7F7F8] px-4 py-3 text-sm text-[#0B4652]"
                role="status"
              >
                Your draft is back.{" "}
                <button
                  type="button"
                  className="font-semibold underline-offset-2 hover:underline"
                  onClick={() => void persist("manual")}
                >
                  Save to history
                </button>
              </p>
            ) : null}

            {showOnboardingPrompt ? (
              <p
                className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#0F172A]"
                role="status"
              >
                <span>
                  Add a logo and confirm your business details when you like.
                </span>
                <span className="flex gap-2">
                  <Link
                    href={routes.onboarding}
                    className="font-semibold text-[#0B7480] underline-offset-2 hover:underline"
                  >
                    Finish setup
                  </Link>
                  <button
                    type="button"
                    className="text-[#475569] underline-offset-2 hover:underline"
                    onClick={() => setShowOnboardingPrompt(false)}
                  >
                    Dismiss
                  </button>
                </span>
              </p>
            ) : null}

            <div className="builder-stack">
              <div className="builder-stack-layer" aria-hidden />
              <div className="builder-stack-sheet">
                <InvoiceSheetScroller>
                  <EditableInvoiceCard
                    invoice={invoice}
                    dispatch={dispatch}
                    onLogoFile={setLogoFromFile}
                    currencySelect={currencySelect}
                    clientPicker={clientPicker}
                    servicePicker={servicePicker}
                    stampRepositioning={stampRepositioning}
                    onStampChange={(stamp) => handleStampChange(stamp)}
                    onExitStampReposition={() => setStampRepositioning(false)}
                    stampAnimate={stampAnimate}
                  />
                </InvoiceSheetScroller>
              </div>
            </div>
          </div>

          <div className="builder-workspace-panel">
            <InvoiceOptionsPanel {...panelProps} />
          </div>
        </div>

        {belowSheet}
      </main>

      <div className="builder-mobile-bar no-print">
        <button
          type="button"
          className="inv-panel-btn-outline"
          aria-label="Options"
          aria-expanded={optionsOpen}
          onClick={() => setOptionsOpen(true)}
        >
          <MoreHorizontal className="h-5 w-5" aria-hidden />
          <span className="builder-mobile-bar-label">Options</span>
        </button>
        <button
          type="button"
          className="inv-panel-btn-outline"
          aria-label="Share"
          onClick={() => void handleShare()}
          disabled={busy}
        >
          <Share2 className="h-5 w-5" aria-hidden />
          <span className="builder-mobile-bar-label">Share</span>
        </button>
        <button
          type="button"
          className="inv-panel-btn-primary"
          onClick={() => void handleDownloadPdf()}
          disabled={busy}
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Download className="h-4 w-4" aria-hidden />
          )}
          <span>
            Download<span className="builder-mobile-bar-pdf"> PDF</span>
          </span>
        </button>
      </div>

      <ShareInvoiceDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        file={shareFile}
        message={buildInvoiceShareMessage(invoice)}
        customerEmail={invoice.customer.email}
      />

      {optionsOpen ? (
        <div
          className="builder-options-sheet no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Invoice options"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOptionsOpen(false);
          }}
        >
          <div className="builder-options-sheet-panel" ref={optionsSheetRef}>
            <div className="mb-3 flex items-center justify-between">
              <p className="inv-panel-kicker" style={{ margin: 0 }}>
                Options
              </p>
              <button
                type="button"
                className="inv-panel-link"
                onClick={() => setOptionsOpen(false)}
              >
                Close
              </button>
            </div>
            <InvoiceOptionsPanel {...panelProps} />
          </div>
        </div>
      ) : null}

      <TemplatePickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        selectedId={invoice.templateId}
        onSelect={handleSelectTemplate}
      />
    </div>
  );
}
