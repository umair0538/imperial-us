"use client";

import Link from "next/link";
import CheckoutHeader from "./CheckoutHeader";
import ShippingAddressForm from "./ShippingAddressForm";
import OrderSummary from "./OrderSummary";
import { useCart } from "@/features/cart/hooks/useCart";
import { useForm } from "react-hook-form";
import { applyVoucher, placeOrder } from "../actions/place-order";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  shippingAddressSchema,
  ShippingAddress,
} from "../validation/shipping-address.schema";
import { Address } from "@/features/address/types/address";
import { useState } from "react";
import type { CartItem } from "@/features/cart/types/cart";
import type { BuyNowSelection } from "../types/checkout";
import { formatPKR } from "@/lib/utils/format-pkr";

interface AppliedVoucher {
  code: string;
  discountPercent: number;
  quantity: number;
  discountAmount: number;
}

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
  const [voucherCode, setVoucherCode] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<AppliedVoucher | null>(null);
  const [voucherMessage, setVoucherMessage] = useState("");
  const [isApplyingVoucher, setIsApplyingVoucher] = useState(false);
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
      isGuestCheckout,
      appliedVoucher?.code
    );
    if (!result.success) {
      setCheckoutError(result.message ?? "Unable to place your order.");
    }
  };

  const onApplyVoucher = async () => {
    setVoucherMessage("");
    setAppliedVoucher(null);
    setIsApplyingVoucher(true);

    try {
      const result = await applyVoucher(voucherCode, buyNowSelection);
      if (!("data" in result) || result.data === undefined) {
        setVoucherMessage(
          "message" in result
            ? result.message
            : "Unable to apply this voucher."
        );
        return;
      }

      const applied = result.data;
      setAppliedVoucher(applied);
      setVoucherMessage(
        `Voucher applied: ${applied.discountPercent}% off ${applied.quantity} item${applied.quantity === 1 ? "" : "s"}.`
      );
    } finally {
      setIsApplyingVoucher(false);
    }
  };

  return (
    <>
      <CheckoutHeader />
      <form onSubmit={handleSubmit(onSubmit)}>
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
            <div className="mb-6 rounded-xl border p-6">
              <label htmlFor="voucher-code" className="mb-3 block font-medium">
                Discount voucher
              </label>
              <div className="flex gap-2">
                <input
                  id="voucher-code"
                  type="text"
                  value={voucherCode}
                  onChange={(event) => {
                    setVoucherCode(event.target.value);
                    setAppliedVoucher(null);
                    setVoucherMessage("");
                  }}
                  autoComplete="off"
                  maxLength={64}
                  className="min-w-0 flex-1 rounded-lg border px-3 py-2"
                  placeholder="Enter code"
                />
                <button
                  type="button"
                  onClick={onApplyVoucher}
                  disabled={isApplyingVoucher || !voucherCode.trim()}
                  className="rounded-lg border px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isApplyingVoucher ? "Applying..." : "Apply"}
                </button>
              </div>
              {voucherMessage && (
                <p
                  className={`mt-3 text-sm ${
                    appliedVoucher ? "text-green-700" : "text-red-600"
                  }`}
                  role="status"
                >
                  {voucherMessage}
                  {appliedVoucher && (
                    <span className="ml-1">
                      Savings: {formatPKR(appliedVoucher.discountAmount)}
                    </span>
                  )}
                </p>
              )}
            </div>
            <OrderSummary
              cart={{ items: checkoutItems }}
              subtotal={checkoutSubtotal}
              discount={checkoutDiscount + (appliedVoucher?.discountAmount ?? 0)}
            />
          </aside>
      </div>
      </form>
    </>
  );
}