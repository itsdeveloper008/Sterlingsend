import { z } from "zod";
import { INVOICE_LIMITS } from "@/lib/validations/invoice-limits";

export const SAVED_SERVICE_NAME_MAX = 100;

export const savedServiceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(
      SAVED_SERVICE_NAME_MAX,
      `Name must be ${SAVED_SERVICE_NAME_MAX} characters or fewer`,
    ),
  description: z
    .string()
    .trim()
    .max(
      INVOICE_LIMITS.itemDescription,
      `Description must be ${INVOICE_LIMITS.itemDescription} characters or fewer`,
    )
    .optional()
    .or(z.literal("")),
  unitPrice: z.coerce
    .number({ message: "Enter a price" })
    .min(0, "Price must be 0 or more")
    .max(INVOICE_LIMITS.maxMoney, "Price is too large"),
  vatRate: z.coerce
    .number({ message: "Enter a VAT rate" })
    .min(0, "VAT must be 0 or more")
    .max(100, "VAT cannot exceed 100%"),
});

export type SavedServiceFormData = z.infer<typeof savedServiceSchema>;
