import { createClient } from "@/lib/supabase/server";
import type { CartProduct, Cart } from "@/features/cart/types/cart";

type CartProductRow = {
  id: string;
  slug: string;
  name: string;
  hero_image: string;
  price_amount: number;
  stock: number;
  product_type: CartProduct["type"];
};

type CartRow = {
  id: string;
  quantity: number;
  waist_size: number | null;
  product: CartProductRow | CartProductRow[] | null;
};

export interface CreateCartItemDto {
  user_id: string;
  product_id: string;
  quantity: number;
  waist_size: number | null;
};

export class CartRepository {
  /**
   * Get user's complete cart
   */
  static async getCart(userId: string) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("cart_items")
      .select(`
        id,
        quantity,
        waist_size,
        created_at,
        updated_at,
        product:products (
          id,
          slug,
          name,
          price_amount,
          stock,
          hero_image,
          product_type
        )
      `)
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return CartRepository.cartFromData(data);
  }

  static async getCartItem(
    userId: string,
    productId: string,
    waistSize: number | null
  ) {
    const supabase = await createClient();

    const query = waistSize === null
      ? supabase
          .from("cart_items")
          .select("id, quantity, waist_size")
          .eq("user_id", userId)
          .eq("product_id", productId)
          .is("waist_size", null)
      : supabase
          .from("cart_items")
          .select("*")
          .eq("user_id", userId)
          .eq("product_id", productId)
          .eq("waist_size", waistSize);

    const { data, error } = await query.maybeSingle();

    if (error) throw error;

    return data;
  }

  static async getProductType(productId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("product_type")
      .eq("id", productId)
      .maybeSingle();

    if (error) throw error;
    return data?.product_type ?? null;
  }

  static async getVariantStock(productId: string, waistSize: number) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("product_variants")
      .select("stock")
      .eq("product_id", productId)
      .eq("waist_size", waistSize)
      .maybeSingle();

    if (error) throw error;
    return data?.stock ?? null;
  }

  static async getCartItemById(cartItemId: string, userId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("cart_items")
      .select("id, product_id, quantity, waist_size")
      .eq("id", cartItemId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  /**
   * Insert new cart item
   */
  static async addItem(item: CreateCartItemDto) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("cart_items")
      .insert(item)
      .select()
      .single();

    if (error) throw error;

    return data;
  }

  /**
   * Update quantity
   */
  static async updateQuantity(
    cartItemId: string,
    quantity: number,
    userId: string
  ) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("cart_items")
      .update({
        quantity,
        updated_at: new Date().toISOString(),
      })
      .eq("id", cartItemId)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) throw error;

    return data;
  }

  /**
   * Remove one item
   */
  static async removeItem(cartItemId: string, userId: string) {
    const supabase = await createClient();

    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("id", cartItemId)
      .eq("user_id", userId);

    if (error) throw error;
  }

  /**
   * Clear user's cart
   */
  static async clearCart(userId: string) {
    const supabase = await createClient();

    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("user_id", userId);

    if (error) throw error;
  }

  /**
   * Get cart count
   */
  static async getCartCount(userId: string) {
    const supabase = await createClient();

    const { count, error } = await supabase
      .from("cart_items")
      .select("*", {
        count: "exact",
        head: true,
      })
      .eq("user_id", userId);

    if (error) throw error;

    return count ?? 0;
  }

  private static cartFromData(data: CartRow[] | null): Cart {
    const cart:Cart = {
        items: [],
        subtotal: 0,
        itemCount: 0
    };

    for (const row of data ?? []) {
        const product = Array.isArray(row.product) ? row.product[0] : row.product;
        if (!product) {
          throw new Error(`Cart item ${row.id} has no associated product.`);
        }

        cart["items"].push({
            id: row.id,
            quantity: row.quantity,
            product: {
                id: product.id,
                slug: product.slug,
                name: product.name,
                heroImage: product.hero_image,
                price: product.price_amount / 100,
                stock: product.stock,
                type: product.product_type,
                waistSize: row.waist_size ?? undefined,
            }
        });
        cart["subtotal"] += product.price_amount;
    }

    cart["subtotal"] = cart["subtotal"] / 100;
    return cart;
  }
}