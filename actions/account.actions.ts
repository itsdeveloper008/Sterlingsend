"use server";

import { revalidatePath } from "next/cache";
import { requireOnboarding } from "@/actions/auth.actions";
import { businessService } from "@/services/business.service";
import { routes } from "@/config/routes";
import { z } from "zod";
import {
  accountSchema,
  type AccountInput,
} from "@/lib/validations/account";

export type AccountActionResult =
  | { success: true }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export async function updateAccountAction(
  input: AccountInput,
): Promise<AccountActionResult> {
  const parsed = accountSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the errors below",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<
        string,
        string[]
      >,
    };
  }

  try {
    const { business } = await requireOnboarding();
    await businessService.update(business.id, {
      businessName: parsed.data.businessName.trim(),
      email: parsed.data.email.trim(),
      businessType: parsed.data.businessType,
      phone: parsed.data.phone,
      addressLine1: parsed.data.addressLine1,
      city: parsed.data.city,
      postcode: parsed.data.postcode.toUpperCase(),
    });
    revalidatePath(routes.account);
    revalidatePath(routes.settings);
    return { success: true };
  } catch (error) {
    console.error("[updateAccountAction]", error);
    return { success: false, error: "Could not save account" };
  }
}
