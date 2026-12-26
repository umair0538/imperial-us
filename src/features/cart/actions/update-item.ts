"use server";

import { invalidateCartCache } from "@/lib/cache";
import { CartService } from "@/lib/services/cart.service";
import { getCartOwner } from "../server/cart-session";

export interface UpdateCartItemInput {
  cartItemId: string;
  quantity: number;
}

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}

export async function updateCartItem(
  input: UpdateCartItemInput
): Promise<ActionResult> {
  try {
    const owner = await getCartOwner();
    if (!owner) {
      return {
        success: false,
        message: "Cart item not found.",
      };
    }

    const result = await CartService.updateQuantity(
      owner,
      input.cartItemId,
      input.quantity
    );

    if (!result.success) {
      return result;
    }

    invalidateCartCache();

    return {
      success: true,
      data: result.data,
    };
  } catch (error) {
    console.error(error);

    return {
      success: false,
      message: "Unable to update cart.",
    };
  }
}