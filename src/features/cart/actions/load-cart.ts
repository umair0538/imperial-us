"use server";

import { createClient } from "@/lib/supabase/server";
import { CartService } from "@/lib/services/cart.service";
import type { Cart } from "../types/cart";

const emptyCart: Cart = { items: [], subtotal: 0, itemCount: 0 };

export async function loadCart(): Promise<Cart> {

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return emptyCart;

  const result = await CartService.getCart(user.id);

  if (!result.success || !result.data) {
    throw new Error(result.message ?? "Unable to load cart.");
  }

  return result.data;
}