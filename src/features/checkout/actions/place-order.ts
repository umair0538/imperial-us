"use server";

import { OrderService } from "@/lib/services/order.service";
import { shippingAddressSchema } from "../validation/shipping-address.schema";
import { clearGuestCartCookie, getCartOwner } from "@/features/cart/server/cart-session";

import type { BuyNowSelection, ShippingAddress } from "../types/checkout";

type PlaceOrderActionResult =
  | { success: false; message: string }
  | {
      success: true;
      data: {
        orderId: string;
        orderNumber: string;
        redirectUrl: string;
        purchase: {
          transaction_id: string;
          value: number;
          shipping: number;
          tax: number;
          items: {
            item_id: string;
            item_name: string;
            price: number;
            quantity: number;
            item_variant?: string;
          }[];
        };
      };
    };

export async function placeOrder(
  address: ShippingAddress,
  buyNowSelection?: BuyNowSelection,
  guestCheckout = false,
  voucherCode?: string
): Promise<PlaceOrderActionResult> {
  const validatedAddress = shippingAddressSchema.safeParse(address);
  if (!validatedAddress.success) {
    return {
      success: false,
      message: validatedAddress.error.issues[0]?.message
        ?? "Please check your contact and shipping details.",
    };
  }

  const owner = await getCartOwner();
  const userId = owner?.userId ?? null;
  const guestCartId = owner?.guestCartId;

  if (
    userId === null
    && (!guestCheckout || (!buyNowSelection && !guestCartId))
  ) {
    return {
      success: false,
      message: "Please login or continue with guest checkout.",
    };
  }

  if (
    userId === null
    && !process.env.SUPABASE_SECRET_KEY
    && !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return {
      success: false,
      message: "Guest checkout needs a server-side Supabase secret key. Configure SUPABASE_SECRET_KEY and restart the app.",
    };
  }

  if (
    voucherCode !== undefined
    && (
      typeof voucherCode !== "string"
      || voucherCode.trim().length === 0
      || voucherCode.trim().length > 64
    )
  ) {
    return {
      success: false,
      message: "The voucher code is invalid.",
    };
  }

  const result = await OrderService.placeOrder(
    userId,
    validatedAddress.data,
    buyNowSelection,
    guestCartId,
    voucherCode?.trim().toUpperCase()
  );

  if (!result.success || result.data === undefined) {
    return {
      success: false as const,
      message: "message" in result
        ? result.message
        : "Unable to place your order.",
    };
  }

  if (guestCartId && buyNowSelection === undefined) {
    await clearGuestCartCookie();
  }

  const redirectUrl = userId !== null
    ? `/account/orders/${encodeURIComponent(result.data.orderId)}`
    : `/checkout/success?orderNumber=${encodeURIComponent(result.data.orderNumber)}`;

  return {
    success: true as const,
    data: {
      ...result.data,
      redirectUrl,
    },
  };
}

export async function applyVoucher(
  code: string,
  buyNowSelection?: BuyNowSelection
) {
  if (
    typeof code !== "string"
    || code.trim().length === 0
    || code.trim().length > 64
  ) {
    return {
      success: false,
      message: "Enter a valid voucher code.",
    };
  }

  const owner = await getCartOwner();
  const result = await OrderService.previewVoucher(
    owner?.userId ?? null,
    code.trim().toUpperCase(),
    buyNowSelection,
    owner?.guestCartId
  );

  if (!("data" in result) || result.data === undefined) {
    return {
      success: false,
      message: "message" in result
        ? result.message
        : "Unable to apply this voucher.",
    };
  }

  return {
    success: true,
    data: {
      code: result.data.code,
      discountPercent: result.data.discountPercent,
      quantity: result.data.quantity,
      discountAmount: result.data.discountAmount,
    },
  };
}