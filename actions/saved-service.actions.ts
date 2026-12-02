"use server";

import { revalidatePath } from "next/cache";
import { requireOnboarding } from "@/actions/auth.actions";
import { savedServiceService } from "@/services/saved-service.service";
import {
  savedServiceSchema,
  type SavedServiceFormData,
} from "@/lib/validations/saved-service";
import { routes } from "@/config/routes";

/** Plain-JSON shape for client components. */
export type SavedServiceItem = {
  id: string;
  name: string;
  description: string;
  unitPrice: number;
  vatRate: number;
};

export type SavedServiceActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

function toItem(service: {
  id: string;
  name: string;
  description?: string;
  unitPrice: number;
  vatRate: number;
}): SavedServiceItem {
  return {
    id: service.id,
    name: service.name,
    description: service.description ?? "",
    unitPrice: service.unitPrice,
    vatRate: service.vatRate,
  };
}

function invalid(error: import("zod").ZodError): SavedServiceActionResult<never> {
  return {
    success: false,
    error: "Please fix the errors below",
    fieldErrors: error.flatten().fieldErrors as Record<string, string[]>,
  };
}

export async function listSavedServicesAction(): Promise<
  SavedServiceActionResult<SavedServiceItem[]>
> {
  try {
    const { business } = await requireOnboarding();
    const services = await savedServiceService.listByBusiness(business.id);
    return { success: true, data: services.map(toItem) };
  } catch (error) {
    console.error("[listSavedServicesAction]", error);
    return { success: false, error: "Could not load saved services" };
  }
}

export async function createSavedServiceAction(
  input: SavedServiceFormData,
): Promise<SavedServiceActionResult<SavedServiceItem>> {
  const parsed = savedServiceSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  try {
    const { business } = await requireOnboarding();
    const service = await savedServiceService.create({
      businessId: business.id,
      name: parsed.data.name,
      description: parsed.data.description || undefined,
      unitPrice: parsed.data.unitPrice,
      vatRate: parsed.data.vatRate,
      vatApplicable: parsed.data.vatRate > 0,
    });
    revalidatePath(routes.savedServices);
    return { success: true, data: toItem(service) };
  } catch (error) {
    console.error("[createSavedServiceAction]", error);
    return { success: false, error: "Could not save service" };
  }
}

export async function updateSavedServiceAction(
  serviceId: string,
  input: SavedServiceFormData,
): Promise<SavedServiceActionResult<SavedServiceItem>> {
  const parsed = savedServiceSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  try {
    const { business } = await requireOnboarding();
    const existing = await savedServiceService.getOwned(serviceId, business.id);
    if (!existing) return { success: false, error: "Service not found" };

    const patch = {
      name: parsed.data.name,
      description: parsed.data.description ?? "",
      unitPrice: parsed.data.unitPrice,
      vatRate: parsed.data.vatRate,
      vatApplicable: parsed.data.vatRate > 0,
    };
    await savedServiceService.update(serviceId, patch);
    revalidatePath(routes.savedServices);
    return { success: true, data: toItem({ id: serviceId, ...patch }) };
  } catch (error) {
    console.error("[updateSavedServiceAction]", error);
    return { success: false, error: "Could not update service" };
  }
}

export async function deleteSavedServiceAction(
  serviceId: string,
): Promise<SavedServiceActionResult> {
  try {
    const { business } = await requireOnboarding();
    const existing = await savedServiceService.getOwned(serviceId, business.id);
    if (!existing) return { success: false, error: "Service not found" };
    await savedServiceService.softDelete(serviceId);
    revalidatePath(routes.savedServices);
    return { success: true, data: undefined };
  } catch (error) {
    console.error("[deleteSavedServiceAction]", error);
    return { success: false, error: "Could not delete service" };
  }
}
