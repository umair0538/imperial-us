import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  sendPendingOrdersEmail,
  type PendingOrderEmail,
} from "@/lib/services/pending-order-email.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PendingOrderRow = {
  id: string;
  shipping_address: unknown;
  status: string;
  total: number | string;
  created_at: string;
  order_items: { product_name: string | null }[] | null;
};

function matchesSecret(supplied: string, expected: string) {
  const suppliedBytes = Buffer.from(supplied);
  const expectedBytes = Buffer.from(expected);
  return suppliedBytes.length === expectedBytes.length
    && timingSafeEqual(suppliedBytes, expectedBytes);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  if (
    typeof value !== "object"
    || value === null
    || Array.isArray(value)
  ) {
    return false;
  }

  return true;
}

function getAddressField(address: unknown, field: string) {
  if (!isRecord(address)) {
    return "";
  }

  const value = address[field];
  return typeof value === "string" ? value.trim() : "";
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error("Pending-order cron is unavailable: CRON_SECRET is missing.");
    return NextResponse.json(
      { success: false, message: "Cron is not configured." },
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

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select(`
      id,
      shipping_address,
      status,
      total,
      created_at,
      order_items(product_name)
    `)
    .not("status", "in", "(cancelled,delivered)")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Unable to load pending orders for the hourly email.", {
      error: error.message,
    });
    return NextResponse.json(
      { success: false, message: "Unable to load pending orders." },
      { status: 500 }
    );
  }

  const rows: PendingOrderRow[] = data;
  if (rows.length === 0) {
    return NextResponse.json({ success: true, sent: false, orderCount: 0 });
  }

  const orders: PendingOrderEmail[] = rows.map((order) => {
    const address = order.shipping_address;
    const name = [
      getAddressField(address, "firstName"),
      getAddressField(address, "lastName"),
    ].filter(Boolean).join(" ");

    return {
      id: order.id,
      name,
      address: [
        getAddressField(address, "address1"),
        getAddressField(address, "address2"),
        getAddressField(address, "city"),
      ].filter(Boolean).join(", "),
      phone: getAddressField(address, "phone"),
      status: order.status,
      amount: Number(order.total),
      createdAt: order.created_at,
      items: (order.order_items ?? [])
        .map((item) => item.product_name)
        .filter((item): item is string => Boolean(item)),
    };
  });

  if (!process.env.RESEND_API_KEY) {
    console.error("Pending-order email not sent: RESEND_API_KEY is missing.");
    return NextResponse.json(
      { success: false, message: "Email delivery is not configured." },
      { status: 500 }
    );
  }

  try {
    await sendPendingOrdersEmail(orders);
  } catch (error) {
    console.error("Unable to send the pending-order email.", {
      error: error instanceof Error ? error.message : "Unknown email delivery error.",
    });
    return NextResponse.json(
      { success: false, message: "Unable to send the pending-order email." },
      { status: 502 }
    );
  }

  return NextResponse.json({
    success: true,
    sent: true,
    orderCount: orders.length,
  });
}
