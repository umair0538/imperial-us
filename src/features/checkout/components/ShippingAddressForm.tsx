"use client";

import { UseFormRegister, FieldErrors } from "react-hook-form";
import { ShippingAddress } from "../types/checkout";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { pakistanAdministrativeRegions } from "../validation/shipping-address.schema";

interface Props {
  register: UseFormRegister<ShippingAddress>;
  errors: FieldErrors<ShippingAddress>;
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
          label="First Name"
          error={errors.firstName?.message}
          {...register("firstName")}
        />

        <Input
          label="Last Name"
          error={errors.lastName?.message}
          {...register("lastName")}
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

      <Input
        label="Address"
        error={errors.address1?.message}
        {...register("address1")}
      />

      <div className="grid gap-4 md:grid-cols-2">

        <Input
          label="City"
          error={errors.city?.message}
          {...register("city")}
        />

        <Select
          label="Province"
          error={errors.state?.message}
          options={[
            { label: "Select a province", value: "" },
            ...pakistanAdministrativeRegions.map((region) => ({
              label: region,
              value: region,
            })),
          ]}
          {...register("state")}
        />

      </div>

    </section>
  );
}