"use server";

import { invalidateCartCache } from "@/lib/cache";
import { CartService } from "@/lib/services/cart.service";
import { getCartOwner } from "../server/cart-session";

export interface AddToCartInput {
  productId: string;
  waistSize?: number;
  quantity?: number;
}

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}

export async function addToCart(
  input: AddToCartInput
): Promise<ActionResult> {
  try {
    const owner = await getCartOwner(true);
    if (!owner) throw new Error("Unable to create cart session.");

    const result = await CartService.addItem(
      owner,
      input.productId,
      input.waistSize,
      input.quantity ?? 1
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
    console.error("Add to cart failed:", error);

    return {
      success: false,
      message: "Unable to add item to cart.",
    };
  }
}