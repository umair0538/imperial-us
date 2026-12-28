"use client";

import Link from "next/link";
import CheckoutHeader from "./CheckoutHeader";
import ShippingAddressForm from "./ShippingAddressForm";
import OrderSummary from "./OrderSummary";
import { useCart } from "@/features/cart/hooks/useCart";
import { useForm } from "react-hook-form";
import { placeOrder } from "../actions/place-order";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  shippingAddressSchema,
  ShippingAddress,
} from "../validation/shipping-address.schema";
import { Address } from "@/features/address/types/address";
import { useState } from "react";
import type { CartItem } from "@/features/cart/types/cart";
import type { BuyNowSelection } from "../types/checkout";

interface CheckoutProps {
  defaultAddress?: Address | null;
  buyNowItem?: CartItem;
  buyNowSelection?: BuyNowSelection;
  isGuestCheckout?: boolean;
}

export default function CheckoutPageContent({
  defaultAddress,
  buyNowItem,
  buyNowSelection,
  isGuestCheckout = false,
}: CheckoutProps) {
  const { cart, subtotal, discount, isLoading, isError } = useCart();
  const [checkoutError, setCheckoutError] = useState("");
  const checkoutItems = buyNowItem ? [buyNowItem] : cart.items;
  const checkoutSubtotal = buyNowItem
    ? buyNowItem.product.originalPrice * buyNowItem.quantity
    : subtotal;
  const checkoutDiscount = buyNowItem
    ? (buyNowItem.product.originalPrice - buyNowItem.product.price)
      * buyNowItem.quantity
    : discount;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShippingAddress>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      firstName: (defaultAddress && defaultAddress.first_name) ?? "",
      lastName: (defaultAddress && defaultAddress.last_name) ?? "",
      email: "",
      phone: (defaultAddress && defaultAddress.phone) ?? "",
      address1: (defaultAddress && defaultAddress.address_line1) ?? "",
      address2: (defaultAddress && defaultAddress.address_line2) ?? "",
      city: (defaultAddress && defaultAddress.city) ?? "",
      state: (defaultAddress && defaultAddress.state) ?? "",
      postalCode: (defaultAddress && defaultAddress.postal_code) ?? "",
      country: "Pakistan",
    },
  });

  if (isLoading && !buyNowItem) {
    return (
      <div className="py-20 text-center">
        Loading checkout...
      </div>
    );
  }

  if (isError && !buyNowItem) {
    return (
      <p className="py-20 text-center" role="alert">
        Unable to load your cart. Please try again.
      </p>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="py-20 text-center">
        Your cart is empty.
      </div>
    );
  }

  if (checkoutItems.some((item) => item.product.launchingSoon)) {
    return (
      <div className="py-20 text-center">
        <p role="alert">
          Remove launching-soon products from your cart before checkout.
        </p>
        <Link className="mt-4 inline-block text-[var(--gold)]" href="/cart">
          Return to cart
        </Link>
      </div>
    );
  }

  const onSubmit = async (data: ShippingAddress) => {
    setCheckoutError("");
    const result = await placeOrder(
      data,
      buyNowSelection,
      isGuestCheckout
    );
    if (!result.success) {
      setCheckoutError(result.message ?? "Unable to place your order.");
    }
  };

  return (
    <>
      <CheckoutHeader />
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
      {checkoutError && (
        <p className="mt-6 text-center text-red-600" role="alert">
          {checkoutError}
        </p>
      )}
      <div className="mt-10 grid gap-12 lg:grid-cols-[2fr_1fr]">
          <section>
            <ShippingAddressForm register={register} errors={errors}/>
          </section>

          <aside className="sticky top-24 h-fit">
            <OrderSummary
              cart={{ items: checkoutItems }}
              subtotal={checkoutSubtotal}
              discount={checkoutDiscount}
            />
          </aside>
      </div>
      </form>
    </>
  );
}