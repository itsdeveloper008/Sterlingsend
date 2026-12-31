import { z } from "zod";
import { businessTypeSchema, phoneSchema } from "@/lib/validations/onboarding";

/** Letters, digits, spaces and hyphens: UK postcodes and ones abroad. */
const postcodeSchema = z
  .string()
  .trim()
  .max(12)
  .refine(
    (value) => value === "" || /^[A-Za-z0-9][A-Za-z0-9 -]{1,10}$/.test(value),
    "Enter a valid postcode",
  );

export const accountSchema = z.object({
  businessName: z
    .string()
    .min(2, "Business name must be at least 2 characters")
    .max(120),
  email: z.string().email("Enter a valid email"),
  businessType: businessTypeSchema,
  phone: phoneSchema,
  addressLine1: z.string().trim().max(160),
  city: z.string().trim().max(80),
  postcode: postcodeSchema,
});

export type AccountInput = z.input<typeof accountSchema>;
