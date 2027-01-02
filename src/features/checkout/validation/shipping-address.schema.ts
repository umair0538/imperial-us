import { z } from "zod";

const shippingAddressFieldsSchema = z.object({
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
    .trim()
    .min(1, "House/Flat number is required"),

  address2: z
    .string()
    .optional(),

  city: z
    .string()
    .min(2, "City is required"),

  state: z.string(),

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

export const shippingAddressSchema = shippingAddressFieldsSchema
  .extend({
    firstName: z.string().trim().min(1, "Full name is required."),
    lastName: z.string().trim(),
  })
  .refine(
    ({ firstName, lastName }) => {
      const fullName = [firstName, lastName].filter(Boolean).join(" ");
      return fullName.length >= 2 && fullName.length <= 80;
    },
    {
      message: "Enter a name between 2 and 80 characters.",
      path: ["firstName"],
    }
  );

export const checkoutShippingAddressSchema = shippingAddressFieldsSchema
  .omit({ address2: true })
  .extend({
    fullName: z
      .string()
      .trim()
      .min(2, "Enter a name between 2 and 80 characters.")
      .max(80, "Enter a name between 2 and 80 characters."),
    sectorBlock: z.string().trim().optional(),
    society: z.string().trim().optional(),
  })
  .transform(({ fullName, sectorBlock, society, ...address }) => {
    const [firstName, ...lastNameParts] = fullName.split(/\s+/);
    const address2 = [sectorBlock, society].filter(Boolean).join(", ");
    return {
      ...address,
      address2: address2 || undefined,
      firstName,
      lastName: lastNameParts.join(" "),
    };
  });

export type ShippingAddress = z.infer<typeof shippingAddressSchema>;
export type ShippingAddressFormValues = z.input<
  typeof checkoutShippingAddressSchema
>;