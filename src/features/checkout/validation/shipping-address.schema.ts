import { z } from "zod";

export const pakistanAdministrativeRegions = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Gilgit-Baltistan",
  "Azad Jammu and Kashmir",
] as const;

const pakistanAdministrativeRegionSet = new Set<string>(
  pakistanAdministrativeRegions
);

export const shippingAddressSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "First name must be at least 2 characters"),

  lastName: z
    .string()
    .trim()
    .min(2, "Last name must be at least 2 characters"),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email address"),

  phone: z
    .string()
    .trim()
    .refine((value) => {
      const digitCount = value.replace(/\D/g, "").length;
      return digitCount >= 10 && digitCount <= 15;
    }, "Please enter a valid phone number"),

  address1: z
    .string()
    .min(5, "Address is too short"),

  address2: z
    .string()
    .optional(),

  city: z
    .string()
    .min(2, "City is required"),

  state: z
    .string()
    .refine(
      (value) => pakistanAdministrativeRegionSet.has(value),
      "Please select a province or region"
    ),

  postalCode: z
    .string()
    .optional(),

  country: z
    .string()
    .refine(
      (value): boolean => value === "Pakistan",
      "Country must be Pakistan"
    ),
});

export type ShippingAddress = z.infer<typeof shippingAddressSchema>;