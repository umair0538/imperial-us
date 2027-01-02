import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { sendOrderCompletionEmail } from "@/lib/services/order-completion-email.service";
import { OrderRepository } from "@/lib/repositories/order.repository";
import { createGuestReviewToken } from "@/lib/utils/guest-review-token";
import { shippingAddressSchema } from "@/features/checkout/validation/shipping-address.schema";

const requestSchema = z.object({
  orderId: z.string().uuid(),
});

function matchesSecret(supplied: string, expected: string) {
  const suppliedBytes = Buffer.from(supplied);
  const expectedBytes = Buffer.from(expected);
  return suppliedBytes.length === expectedBytes.length
    && timingSafeEqual(suppliedBytes, expectedBytes);
}

export async function POST(request: Request) {
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret) {
    console.error("Order completion API is unavailable: INTERNAL_API_SECRET is missing.");
    return NextResponse.json(
      { success: false, message: "Internal API is not configured." },
      { status: 500 }
    );
  }

  const authorization = request.headers.get("authorization") ?? "";
  const suppliedSecret = authorization.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : "";
  if (!matchesSecret(suppliedSecret, secret)) {
    return NextResponse.json(
      { success: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: "A valid orderId is required." },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  const { data: updatedOrder, error: updateError } =
    await OrderRepository.markDelivered(parsed.data.orderId);

  if (updateError) {
    console.error("Unable to mark the order delivered.", {
      orderId: parsed.data.orderId,
      error: updateError.message,
    });
    return NextResponse.json(
      { success: false, message: "Unable to complete this order." },
      { status: 500 }
    );
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select(`
      id,
      order_number,
      status,
      delivered_at,
      shipping_address,
      total,
      order_items(
        id,
        product_name,
        quantity,
        waist_size
      )
    `)
    .eq("id", parsed.data.orderId)
    .maybeSingle();

  if (orderError) {
    console.error("Unable to load order completion details.", {
      orderId: parsed.data.orderId,
      error: orderError.message,
    });
    return NextResponse.json(
      { success: false, message: "Unable to load this order." },
      { status: 500 }
    );
  }

  if (!order) {
    return NextResponse.json(
      { success: false, message: "Order not found." },
      { status: 404 }
    );
  }

  if (order.status === "cancelled") {
    return NextResponse.json(
      { success: false, message: "A cancelled order cannot be completed." },
      { status: 409 }
    );
  }

  if (updatedOrder) {
    const { error: eventError } = await supabase
      .from("order_events")
      .insert({
        order_id: order.id,
        status: "delivered",
        title: "Order Delivered",
        description: "Your order has been delivered successfully.",
      });

    if (eventError) {
      console.error("Unable to record the delivered order event.", {
        orderId: order.id,
        error: eventError.message,
      });
      return NextResponse.json(
        { success: false, message: "Unable to record order completion." },
        { status: 500 }
      );
    }
  }

  const address = shippingAddressSchema.safeParse(order.shipping_address);
  if (!address.success) {
    console.error("Order completion email not sent: shipping address is invalid.", {
      orderNumber: order.order_number,
    });
    return NextResponse.json(
      { success: false, message: "The order has no valid customer email address." },
      { status: 500 }
    );
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.shopimperialus.com")
    .replace(/\/+$/, "");
  const sent = await sendOrderCompletionEmail({
    orderId: order.id,
    orderNumber: order.order_number,
    recipient: address.data.email,
    total: Number(order.total),
    items: order.order_items.map((item) => {
      const token = createGuestReviewToken(item.id, order.delivered_at);
      return {
        name: item.product_name,
        quantity: item.quantity,
        waistSize: item.waist_size,
        reviewUrl: `${siteUrl}/reviews/${token}`,
      };
    }),
  });

  if (!sent) {
    return NextResponse.json(
      { success: false, message: "The order was delivered, but the thank-you email could not be sent." },
      { status: 502 }
    );
  }

  return NextResponse.json({
    success: true,
    message: "Order delivered and thank-you email sent.",
  });
}
