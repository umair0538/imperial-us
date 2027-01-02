import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { CartItem } from "@/features/cart/types/cart";
import type { VoucherQuote } from "@/lib/services/voucher.service";
import { getDiscountedPriceAmount } from "@/lib/utils/product-pricing";

export interface CreateOrderParams {
  userId: string | null;
  orderNumber: string;
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
  paymentStatus: string;
  paymentProvider: string;
  shippingAddress: unknown;
}

export class OrderRepository {
  static async createOrder(params: CreateOrderParams) {
    const supabase = params.userId === null
      ? createAdminClient()
      : await createClient();

    const { data, error } = await supabase
      .from("orders")
      .insert({
        user_id: params.userId,
        order_number: params.orderNumber,
        subtotal: params.subtotal,
        shipping: params.shipping,
        tax: params.tax,
        discount: params.discount,
        total: params.total,
        payment_status: params.paymentStatus,
        payment_provider: params.paymentProvider,
        shipping_address: params.shippingAddress,
        status: "pending",
      })
      .select()
      .single();

    return { data, error };
  }

  static async createOrderItems(
    orderId: string,
    cartItems: CartItem[],
    userId: string | null,
    voucherQuote?: VoucherQuote
  ) {
    const supabase = userId === null
      ? createAdminClient()
      : await createClient();

    if (voucherQuote && Object.values(voucherQuote.allocations).some((quantity) => quantity > 0)) {
      for (const [itemId, quantity] of Object.entries(voucherQuote.allocations)) {
        if (!Number.isInteger(quantity) || quantity < 1) {
          throw new Error(`Invalid voucher allocation for cart item ${itemId}.`);
        }
      }
    }

    const items = cartItems.map((item) => {
      const originalUnitPriceCents = Math.round(item.product.price * 100);
      const discountedQuantity = voucherQuote?.allocations[item.id] ?? 0;

      if (
        !Number.isInteger(discountedQuantity)
        || discountedQuantity < 0
        || discountedQuantity > item.quantity
      ) {
        throw new Error(`Invalid voucher allocation for cart item ${item.id}.`);
      }
      const appliedVoucher = discountedQuantity > 0 ? voucherQuote ?? null : null;
      if (discountedQuantity > 0 && appliedVoucher === null) {
        throw new Error("Voucher allocation is missing its voucher details.");
      }

      const voucherDiscountCents = appliedVoucher
        ? (
          originalUnitPriceCents
          - getDiscountedPriceAmount(
            originalUnitPriceCents,
            appliedVoucher.discountPercent
          )
        ) * discountedQuantity
        : 0;

      return {
        order_id: orderId,
        product_id: item.product.id,
        variant_id: item.product.variantId ?? null,
        product_name: item.product.name,
        image: item.product.heroImage,
        quantity: item.quantity,
        unit_price: originalUnitPriceCents / 100,
        total_price: (
          originalUnitPriceCents * item.quantity - voucherDiscountCents
        ) / 100,
        waist_size: item.product.waistSize ?? null,
        voucher_id: appliedVoucher?.voucherId ?? null,
        voucher_original_unit_price: appliedVoucher
          ? originalUnitPriceCents / 100
          : null,
        voucher_quantity: discountedQuantity,
        voucher_discount_amount: voucherDiscountCents / 100,
      };
    });

    return supabase
      .from("order_items")
      .insert(items)
      .select();
  }

  static async consumeVoucher(voucherId: string, orderId: string, userId: string | null) {
    const supabase = userId === null
      ? createAdminClient()
      : await createClient();

    return supabase.rpc("consume_voucher_for_order", {
      p_voucher_id: voucherId,
      p_order_id: orderId,
    });
  }

  static async discardUnredeemedOrder(orderId: string, userId: string | null) {
    const supabase = userId === null
      ? createAdminClient()
      : await createClient();

    return supabase.rpc("discard_unredeemed_order", {
      p_order_id: orderId,
    });
  }

  static async findByUser(userId: string) {
    const supabase = await createClient();

    return supabase
      .from("orders")
      .select(`
        *,
        order_items(
          *,
          reviews(
            id,
            rating
          )
        )
    `)
      .eq("user_id", userId)
      .order("created_at", {
        ascending: false,
      });
  }

  static async findById(orderId: string, userId: string) {
    const supabase = await createClient();

    return supabase
      .from("orders")
      .select(`
        *,
        order_items(
          *,
          reviews(
            id,
            rating
          )
        )
    `)
      .eq("id", orderId)
      .eq("user_id", userId)
      .single();
  }

  static async createOrderEvent({
    orderId,
    status,
    title,
    description,
    userId,
  }: {
    orderId: string;
    status: string;
    title: string;
    description?: string;
    userId: string | null;
  }) {
    const supabase = userId === null
      ? createAdminClient()
      : await createClient();

    return supabase
      .from("order_events")
      .insert({
        order_id: orderId,
        status,
        title,
        description,
      });
  }

  static async findOrderDetails(orderId: string) {
    const supabase = await createClient();

    return supabase
      .from("orders")
      .select(`
        *,
        order_items(*),
        order_events(*)
      `)
      .eq("id", orderId)
      .single();
  }

  static async markDelivered(orderId: string) {
    const supabase = createAdminClient();

    return supabase
      .from("orders")
      .update({
        status: "delivered",
        delivered_at: new Date().toISOString(),
      })
      .eq("id", orderId)
      .neq("status", "delivered")
      .neq("status", "cancelled")
      .select("id")
      .maybeSingle();
  }

  static async findCurrentUserOrders(userId: string) {
    const supabase = await createClient();

    return supabase
        .from("orders")
        .select(`
            *,
            order_items(
                product_name,
                image
            )
        `)
        .eq("user_id", userId)
        .order("created_at", {
            ascending: false,
        });
  }
}