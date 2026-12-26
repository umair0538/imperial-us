"use server";

import { invalidateCartCache } from "@/lib/cache";
import { CartService } from "@/lib/services/cart.service";
import { getCartOwner } from "../server/cart-session";

export interface ActionResult {
  success: boolean;
  message?: string;
}

export async function removeCartItem(
  cartItemId: string
): Promise<ActionResult> {
  try {
    const owner = await getCartOwner();
    if (!owner) {
      return {
        success: false,
        message: "Cart item not found.",
      };
    }

    const result = await CartService.removeItem(owner, cartItemId);

    if (!result.success) {
      return result;
    }

    invalidateCartCache();

    return {
      success: true,
    };
  } catch (error) {
    console.error(error);

    return {
      success: false,
      message: "Unable to remove cart item.",
    };
  }
}