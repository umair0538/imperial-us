"use server";

import { CartService } from "@/lib/services/cart.service";
import { getCartOwner } from "../server/cart-session";
import type { Cart } from "../types/cart";

const emptyCart: Cart = { items: [], subtotal: 0, discount: 0, itemCount: 0 };

export async function loadCart(): Promise<Cart> {
  const owner = await getCartOwner();
  if (!owner) return emptyCart;
  const result = await CartService.getCart(owner);

  if (!result.success || !result.data) {
    throw new Error(result.message ?? "Unable to load cart.");
  }

  return result.data;
}