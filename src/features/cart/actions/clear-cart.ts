"use server";

import { invalidateCartCache } from "@/lib/cache";
import { CartService } from "@/lib/services/cart.service";
import { getCartOwner } from "../server/cart-session";

export interface ActionResult {
  success: boolean;
  message?: string;
}

export async function clearCart(): Promise<ActionResult> {
  try {
    const owner = await getCartOwner();
    if (!owner) {
      return {
        success: false,
        message: "Cart is empty.",
      };
    }

    const result = await CartService.clearCart(owner);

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
      message: "Unable to clear cart.",
    };
  }
}