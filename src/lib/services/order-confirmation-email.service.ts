import "server-only";

import { Resend } from "resend";
import type { ShippingAddress } from "@/features/checkout/types/checkout";
import { formatPKR } from "@/lib/utils/format-pkr";

type OrderConfirmationItem = {
  name: string;
  quantity: number;
  totalPrice: number;
  waistSize: number | null;
};

type OrderConfirmationEmail = {
  orderId: string;
  orderNumber: string;
  recipient: string;
  address: ShippingAddress;
  items: OrderConfirmationItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
  paymentProvider: string;
  paymentStatus: string;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getPaymentMethod(provider: string) {
  return provider === "COD" ? "Cash on delivery" : provider;
}

export async function sendOrderConfirmationEmail(
  order: OrderConfirmationEmail
) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Order confirmation email not sent: RESEND_API_KEY is missing.", {
      orderNumber: order.orderNumber,
    });
    return;
  }

  const itemRows = order.items.map((item) => {
    const variant = item.waistSize === null
      ? ""
      : ` (Waist ${item.waistSize})`;
    const name = escapeHtml(`${item.name}${variant}`);

    return `<tr>
      <td style="padding:12px 8px;border-bottom:1px solid #e8e4dc;">${name}</td>
      <td style="padding:12px 8px;border-bottom:1px solid #e8e4dc;text-align:center;">${item.quantity}</td>
      <td style="padding:12px 8px;border-bottom:1px solid #e8e4dc;text-align:right;">${formatPKR(item.totalPrice)}</td>
    </tr>`;
  }).join("");

  const addressLines = [
    `${order.address.firstName} ${order.address.lastName}`,
    order.address.address1,
    order.address.address2,
    [order.address.city, order.address.state, order.address.postalCode]
      .filter(Boolean)
      .join(", "),
    order.address.country,
    order.address.phone,
  ].filter((line): line is string => Boolean(line));
  const htmlAddress = addressLines.map((line) => escapeHtml(line)).join("<br>");
  const textAddress = addressLines.join("\n");
  const paymentMethod = getPaymentMethod(order.paymentProvider);
  const paymentNote = order.paymentStatus === "pending"
    ? "Payment is due when your order is delivered."
    : `Payment status: ${order.paymentStatus}.`;
  const totals = [
    `Subtotal: ${formatPKR(order.subtotal)}`,
    `Shipping: ${formatPKR(order.shipping)}`,
    `Tax: ${formatPKR(order.tax)}`,
    `Discount: -${formatPKR(order.discount)}`,
    `Total: ${formatPKR(order.total)}`,
  ];

  const resend = new Resend(apiKey);
  let result;
  try {
    result = await resend.emails.send(
      {
        from: "Imperial US <noreply@updates.shopimperialus.com>",
        to: [order.recipient],
        subject: `Order received — ${order.orderNumber}`,
        html: `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#f7f6f3;color:#222;font-family:Arial,sans-serif;">
    <div style="margin:0 auto;max-width:640px;padding:32px 16px;">
      <div style="background:#fff;border:1px solid #e8e4dc;padding:32px;">
        <p style="margin:0 0 12px;color:#987b42;font-size:12px;letter-spacing:3px;text-transform:uppercase;">Imperial US</p>
        <h1 style="margin:0 0 12px;font-size:26px;font-weight:500;">Thank you for your order</h1>
        <p style="margin:0 0 24px;color:#666;line-height:1.6;">We’ve received your order. We’ll contact you if we need any additional information.</p>
        <p style="margin:0 0 24px;"><strong>Order number:</strong> ${escapeHtml(order.orderNumber)}</p>
        <h2 style="margin:0 0 12px;font-size:17px;font-weight:600;">Order summary</h2>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <thead>
            <tr>
              <th style="padding:10px 8px;border-bottom:1px solid #d8d2c7;text-align:left;">Item</th>
              <th style="padding:10px 8px;border-bottom:1px solid #d8d2c7;text-align:center;">Qty</th>
              <th style="padding:10px 8px;border-bottom:1px solid #d8d2c7;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>${itemRows}</tbody>
        </table>
        <div style="margin:16px 0 28px;">
          ${totals.map((line) => `<p style="margin:6px 0;text-align:right;">${escapeHtml(line)}</p>`).join("")}
        </div>
        <h2 style="margin:0 0 8px;font-size:17px;font-weight:600;">Payment</h2>
        <p style="margin:0 0 6px;">${escapeHtml(paymentMethod)}</p>
        <p style="margin:0 0 28px;color:#666;">${escapeHtml(paymentNote)}</p>
        <h2 style="margin:0 0 8px;font-size:17px;font-weight:600;">Delivery address</h2>
        <p style="margin:0;color:#555;line-height:1.7;">${htmlAddress}</p>
        <p style="margin:28px 0 0;color:#666;line-height:1.6;">Thank you for choosing Imperial US.</p>
      </div>
    </div>
  </body>
</html>`,
        text: [
          "Thank you for your order.",
          `Order number: ${order.orderNumber}`,
          "",
          "Order summary:",
          ...order.items.map((item) => {
            const variant = item.waistSize === null
              ? ""
              : ` (Waist ${item.waistSize})`;
            return `${item.name}${variant} × ${item.quantity}: ${formatPKR(item.totalPrice)}`;
          }),
          "",
          ...totals,
          "",
          `Payment: ${paymentMethod}`,
          paymentNote,
          "",
          "Delivery address:",
          textAddress,
          "",
          "Thank you for choosing Imperial US.",
        ].join("\n"),
      },
      { idempotencyKey: `order-confirmation/${order.orderId}` }
    );
  } catch (error) {
    console.error("Order confirmation email request failed.", {
      orderNumber: order.orderNumber,
      error: error instanceof Error ? error.message : "Unknown network error.",
    });
    return;
  }

  if (result.error) {
    console.error("Order confirmation email was rejected by Resend.", {
      orderNumber: order.orderNumber,
      error: result.error.message,
    });
  }
}
