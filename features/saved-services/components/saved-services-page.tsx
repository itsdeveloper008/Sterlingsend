"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ListChecks, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/form-field";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DataSurface,
  EmptyState,
  PageHeader,
  PageShell,
} from "@/components/design-system";
import {
  createSavedServiceAction,
  deleteSavedServiceAction,
  updateSavedServiceAction,
  type SavedServiceItem,
} from "@/actions/saved-service.actions";
import {
  SAVED_SERVICE_NAME_MAX,
  savedServiceSchema,
} from "@/lib/validations/saved-service";
import { INVOICE_LIMITS } from "@/lib/validations/invoice-limits";
import { formatInvoiceCurrency } from "@/features/invoices/lib/format";

type Draft = {
  name: string;
  description: string;
  unitPrice: string;
  vatRate: string;
};

const EMPTY_DRAFT: Draft = {
  name: "",
  description: "",
  unitPrice: "",
  vatRate: "20",
};

type FieldErrors = Partial<Record<keyof Draft, string>>;

export function SavedServicesPage({
  initialServices,
  currency,
}: {
  initialServices: SavedServiceItem[];
  currency: string;
}) {
  const [services, setServices] = useState(initialServices);
  const [editing, setEditing] = useState<SavedServiceItem | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SavedServiceItem | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  function openCreate() {
    setEditing(null);
    setDraft(EMPTY_DRAFT);
    setErrors({});
    setFormOpen(true);
  }

  function openEdit(service: SavedServiceItem) {
    setEditing(service);
    setDraft({
      name: service.name,
      description: service.description,
      unitPrice: String(service.unitPrice),
      vatRate: String(service.vatRate),
    });
    setErrors({});
    setFormOpen(true);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const input = {
      name: draft.name,
      description: draft.description,
      unitPrice: draft.unitPrice.trim() === "" ? Number.NaN : Number(draft.unitPrice),
      vatRate: draft.vatRate.trim() === "" ? Number.NaN : Number(draft.vatRate),
    };
    const parsed = savedServiceSchema.safeParse(input);
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof Draft;
        next[key] ??= issue.message;
      }
      setErrors(next);
      return;
    }

    setSaving(true);
    const result = editing
      ? await updateSavedServiceAction(editing.id, parsed.data)
      : await createSavedServiceAction(parsed.data);
    setSaving(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    setServices((current) => {
      const rest = current.filter((service) => service.id !== result.data.id);
      return [...rest, result.data].sort((a, b) =>
        a.name.localeCompare(b.name, "en-GB", { sensitivity: "base" }),
      );
    });
    toast.success(editing ? "Service updated" : "Service saved");
    setFormOpen(false);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = await deleteSavedServiceAction(deleteTarget.id);
    setDeleting(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    setServices((current) =>
      current.filter((service) => service.id !== deleteTarget.id),
    );
    setDeleteTarget(null);
    toast.success("Service deleted");
  }

  function field<K extends keyof Draft>(key: K, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  }

  return (
    <PageShell className="ss-calm-zone">
      <PageHeader
        title="Saved services"
        description="Services and products you bill often. Add them to an invoice in one click."
        action={
          services.length > 0 ? (
            <Button onClick={openCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Add service
            </Button>
          ) : undefined
        }
      />

      {services.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No saved services yet"
          description="Save a service with its price and VAT rate, then pick it when you create an invoice."
          action={
            <Button onClick={openCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Add service
            </Button>
          }
        />
      ) : (
        <DataSurface>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">VAT</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.map((service) => (
                <TableRow key={service.id}>
                  <TableCell className="max-w-[20rem]">
                    <p className="truncate font-medium text-foreground">
                      {service.name}
                    </p>
                    {service.description ? (
                      <p className="truncate text-xs text-muted-foreground">
                        {service.description}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatInvoiceCurrency(service.unitPrice, currency)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {service.vatRate}%
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEdit(service)}
                        aria-label={`Edit ${service.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setDeleteTarget(service)}
                        aria-label={`Delete ${service.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DataSurface>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit service" : "Add service"}</DialogTitle>
            <DialogDescription>
              The name becomes the line item description on your invoice.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-3" onSubmit={handleSubmit} noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="service-name">Name</Label>
              <Input
                id="service-name"
                value={draft.name}
                maxLength={SAVED_SERVICE_NAME_MAX}
                onChange={(event) => field("name", event.target.value)}
                aria-invalid={errors.name ? true : undefined}
                placeholder="e.g. Website maintenance (monthly)"
                autoFocus
              />
              <FieldError message={errors.name} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="service-description">Details (optional)</Label>
              <Textarea
                id="service-description"
                value={draft.description}
                maxLength={INVOICE_LIMITS.itemDescription}
                onChange={(event) => field("description", event.target.value)}
                aria-invalid={errors.description ? true : undefined}
                rows={2}
              />
              <FieldError message={errors.description} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="service-price">Price ({currency})</Label>
                <Input
                  id="service-price"
                  inputMode="decimal"
                  value={draft.unitPrice}
                  onChange={(event) =>
                    field("unitPrice", event.target.value.replace(/[^0-9.]/g, ""))
                  }
                  aria-invalid={errors.unitPrice ? true : undefined}
                  placeholder="0.00"
                />
                <FieldError message={errors.unitPrice} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="service-vat">VAT %</Label>
                <Input
                  id="service-vat"
                  inputMode="decimal"
                  value={draft.vatRate}
                  onChange={(event) =>
                    field("vatRate", event.target.value.replace(/[^0-9.]/g, ""))
                  }
                  aria-invalid={errors.vatRate ? true : undefined}
                />
                <FieldError message={errors.vatRate} />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : editing ? "Save changes" : "Save service"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete service"
        description={
          <>
            Remove{" "}
            <span className="font-medium text-foreground">
              {deleteTarget?.name}
            </span>{" "}
            from your saved services? Existing invoices are not changed.
          </>
        }
        confirmLabel="Delete service"
        destructive
        loading={deleting}
        onConfirm={() => void handleDelete()}
      />
    </PageShell>
  );
}
