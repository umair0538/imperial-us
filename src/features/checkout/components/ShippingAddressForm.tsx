"use client";

import { UseFormRegister, FieldErrors } from "react-hook-form";
import Input from "@/components/ui/Input";
import type { ShippingAddressFormValues } from "../validation/shipping-address.schema";

interface Props {
  register: UseFormRegister<ShippingAddressFormValues>;
  errors: FieldErrors<ShippingAddressFormValues>;
}

export default function ShippingAddressForm({
  register,
  errors,
}: Props) {
  return (
    <section className="space-y-8">

      <h2 className="text-2xl font-serif">
        Shipping Address
      </h2>

      {/* Name */}
      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label="Full name"
          autoComplete="name"
          error={errors.fullName?.message}
          {...register("fullName")}
        />
      </div>

      {/* Contact */}

      <div className="grid gap-4 md:grid-cols-2">

        <Input
          label="Email"
          type="email"
          required
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Phone"
          required
          error={errors.phone?.message}
          {...register("phone")}
        />

      </div>

      {/* Address */}

      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label="House/Flat number"
          error={errors.address1?.message}
          {...register("address1")}
        />
        <Input
          label="Sector/Block"
          error={errors.sectorBlock?.message}
          {...register("sectorBlock")}
        />
        <Input
          label="Society"
          error={errors.society?.message}
          {...register("society")}
        />
        <Input
          label="City"
          error={errors.city?.message}
          {...register("city")}
        />
      </div>

      <input type="hidden" {...register("state")} />
    </section>
  );
}