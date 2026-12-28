import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { CartProduct, Cart } from "@/features/cart/types/cart";
import { getDiscountedPriceAmount } from "@/lib/utils/product-pricing";

export type CartOwner =
  | { userId: string; guestCartId?: never }
  | { guestCartId: string; userId?: never };

type CartProductRow = {
  id: string;
  slug: string;
  name: string;
  hero_image: string;
  price_amount: number;
  discount_percent: number;
  is_launching_soon: boolean;
  product_type: CartProduct["type"];
};

type CartVariantRow = {
  id: string;
  waist_size: number | null;
  stock: number;
};

type CartRow = {
  id: string;
  quantity: number;
  waist_size: number | null;
  variant_id: string | null;
  variant: CartVariantRow | CartVariantRow[] | null;
  product: CartProductRow | CartProductRow[] | null;
};

export interface CreateCartItemDto {
  user_id: string | null;
  guest_cart_id: string | null;
  product_id: string;
  variant_id: string;
  quantity: number;
  waist_size: number | null;
};

export class CartRepository {
  private static async clientFor(owner: CartOwner) {
    return owner.guestCartId !== undefined
      ? createAdminClient()
      : createClient();
  }

  private static ownerColumn(owner: CartOwner) {
    return owner.guestCartId !== undefined ? "guest_cart_id" : "user_id";
  }

  private static ownerId(owner: CartOwner) {
    return owner.guestCartId !== undefined ? owner.guestCartId : owner.userId;
  }

  /**
   * Get the complete cart for an account or guest session.
   */
  static async getCart(owner: CartOwner) {
    const supabase = await CartRepository.clientFor(owner);

    const { data, error } = await supabase
      .from("cart_items")
      .select(`
        id,
        quantity,
        waist_size,
        variant_id,
        created_at,
        updated_at,
        variant:product_variants!cart_items_variant_product_fkey (
          id,
          waist_size,
          stock
        ),
        product:products (
          id,
          slug,
          name,
          price_amount,
          discount_percent,
          hero_image,
          product_type,
          is_launching_soon
        )
      `)
      .eq(CartRepository.ownerColumn(owner), CartRepository.ownerId(owner))
      .order("created_at", { ascending: false });

    if (error) throw error;

    return CartRepository.cartFromData(data);
  }

  static async getCartItem(
    owner: CartOwner,
    productId: string,
    waistSize: number | null
  ) {
    const supabase = await CartRepository.clientFor(owner);

    const query = waistSize === null
      ? supabase
          .from("cart_items")
          .select("id, quantity, waist_size, variant_id")
          .eq(CartRepository.ownerColumn(owner), CartRepository.ownerId(owner))
          .eq("product_id", productId)
          .is("waist_size", null)
      : supabase
          .from("cart_items")
          .select("id, quantity, waist_size, variant_id")
          .eq(CartRepository.ownerColumn(owner), CartRepository.ownerId(owner))
          .eq("product_id", productId)
          .eq("waist_size", waistSize);

    const { data, error } = await query.maybeSingle();

    if (error) throw error;

    return data;
  }

  static async getProductForCart(productId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("product_type, is_launching_soon")
      .eq("id", productId)
      .maybeSingle();

    if (error) throw error;
    return data
      ? {
          type: data.product_type,
          launchingSoon: data.is_launching_soon,
        }
      : null;
  }

  static async getProductVariant(productId: string, waistSize: number | null) {
    const supabase = await createClient();
    const query = supabase
      .from("product_variants")
      .select("id, waist_size, stock")
      .eq("product_id", productId);

    const { data, error } = await (
      waistSize === null
        ? query.is("waist_size", null)
        : query.eq("waist_size", waistSize)
    ).maybeSingle();

    if (error) throw error;
    return data;
  }

  static async getVariantStock(variantId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("product_variants")
      .select("stock")
      .eq("id", variantId)
      .maybeSingle();

    if (error) throw error;
    return data?.stock ?? null;
  }

  static async getCartItemById(cartItemId: string, owner: CartOwner) {
    const supabase = await CartRepository.clientFor(owner);
    const { data, error } = await supabase
      .from("cart_items")
      .select("id, product_id, quantity, waist_size, variant_id")
      .eq("id", cartItemId)
      .eq(CartRepository.ownerColumn(owner), CartRepository.ownerId(owner))
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  /**
   * Insert new cart item
   */
  static async addItem(item: CreateCartItemDto, owner: CartOwner) {
    const supabase = await CartRepository.clientFor(owner);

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
    owner: CartOwner,
    variantId?: string
  ) {
    const supabase = await CartRepository.clientFor(owner);

    const { data, error } = await supabase
      .from("cart_items")
      .update({
        quantity,
        updated_at: new Date().toISOString(),
        ...(variantId ? { variant_id: variantId } : {}),
      })
      .eq("id", cartItemId)
      .eq(CartRepository.ownerColumn(owner), CartRepository.ownerId(owner))
      .select()
      .single();

    if (error) throw error;

    return data;
  }

  /**
   * Remove one item
   */
  static async removeItem(cartItemId: string, owner: CartOwner) {
    const supabase = await CartRepository.clientFor(owner);

    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("id", cartItemId)
      .eq(CartRepository.ownerColumn(owner), CartRepository.ownerId(owner));

    if (error) throw error;
  }

  /**
   * Clear user's cart
   */
  static async clearCart(owner: CartOwner) {
    const supabase = await CartRepository.clientFor(owner);

    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq(CartRepository.ownerColumn(owner), CartRepository.ownerId(owner));

    if (error) throw error;
  }

  /**
   * Get cart count
   */
  static async getCartCount(owner: CartOwner) {
    const supabase = await CartRepository.clientFor(owner);

    const { count, error } = await supabase
      .from("cart_items")
      .select("*", {
        count: "exact",
        head: true,
      })
      .eq(CartRepository.ownerColumn(owner), CartRepository.ownerId(owner));

    if (error) throw error;

    return count ?? 0;
  }

  private static cartFromData(data: CartRow[] | null): Cart {
    const cart:Cart = {
        items: [],
        subtotal: 0,
        discount: 0,
        itemCount: 0
    };

    for (const row of data ?? []) {
        const product = Array.isArray(row.product) ? row.product[0] : row.product;
        if (!product) {
          throw new Error(`Cart item ${row.id} has no associated product.`);
        }
        const variant = Array.isArray(row.variant) ? row.variant[0] : row.variant;
        const discountedPriceAmount = getDiscountedPriceAmount(
          product.price_amount,
          product.discount_percent
        );
        const launchingSoon = product.is_launching_soon;

        cart["items"].push({
            id: row.id,
            quantity: row.quantity,
            product: {
                id: product.id,
                slug: product.slug,
                name: product.name,
                heroImage: product.hero_image,
                price: discountedPriceAmount / 100,
                originalPrice: product.price_amount / 100,
                discountPercent: product.discount_percent,
                launchingSoon,
                stock: variant?.stock ?? 0,
                type: product.product_type,
                variantId: row.variant_id ?? undefined,
                waistSize: row.waist_size ?? undefined,
            }
        });
        if (!launchingSoon) {
          cart["subtotal"] += product.price_amount * row.quantity;
          cart["discount"] +=
            (product.price_amount - discountedPriceAmount) * row.quantity;
        }
        cart["itemCount"] += row.quantity;
    }

    cart["subtotal"] = cart["subtotal"] / 100;
    cart["discount"] = cart["discount"] / 100;
    return cart;
  }
}