import "server-only";

import { Resend } from "resend";
import { siteConfig } from "@/config/site";
import { formatPKR } from "@/lib/utils/format-pkr";

export type OrderCompletionEmail = {
  orderId: string;
  orderNumber: string;
  recipient: string;
  total: number;
  items: Array<{
    name: string;
    quantity: number;
    waistSize: number | null;
    reviewUrl: string;
  }>;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function sendOrderCompletionEmail(
  order: OrderCompletionEmail
) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Order completion email not sent: RESEND_API_KEY is missing.", {
      orderNumber: order.orderNumber,
    });
    return false;
  }

  const reviews = order.items.map((item) => {
    const name = escapeHtml(item.name);
    const variant = item.waistSize === null
      ? ""
      : ` (Waist ${item.waistSize})`;
    const reviewUrl = escapeHtml(item.reviewUrl);

    return {
      html: `<li style="margin:0 0 12px;"><strong>${name}${escapeHtml(variant)}</strong> × ${item.quantity} — <a href="${reviewUrl}" style="color:#987b42;">Write a review</a></li>`,
      text: `- ${item.name}${variant} × ${item.quantity}: ${item.reviewUrl}`,
    };
  });
  const whatsappNumber = siteConfig.whatsapp.number;
  const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/\D/g, "")}`;

  const resend = new Resend(apiKey);
  let result;
  try {
    result = await resend.emails.send(
      {
        from: "Imperial US <noreply@updates.shopimperialus.com>",
        to: [order.recipient],
        subject: `Thank you — ${order.orderNumber}`,
        html: `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#f7f6f3;color:#222;font-family:Arial,sans-serif;">
    <div style="margin:0 auto;max-width:640px;padding:32px 16px;">
      <div style="background:#fff;border:1px solid #e8e4dc;padding:32px;">
        <p style="margin:0 0 12px;color:#987b42;font-size:12px;letter-spacing:3px;text-transform:uppercase;">Imperial US</p>
        <h1 style="margin:0 0 12px;font-size:26px;font-weight:500;">Thank you for your order</h1>
        <p style="margin:0 0 24px;color:#666;line-height:1.6;">We hope you’re enjoying your purchase. We’d love to hear what you think.</p>
        <p style="margin:0 0 24px;"><strong>Order number:</strong> ${escapeHtml(order.orderNumber)}</p>
        <h2 style="margin:0 0 8px;font-size:17px;font-weight:600;">Need help with your order?</h2>
        <p style="margin:0 0 6px;color:#666;line-height:1.6;">If something isn't right with your purchase, we're here to help. Message us on WhatsApp and we'll do our best to resolve it.</p>
        <p style="margin:0 0 28px;"><a href="${escapeHtml(whatsappUrl)}" style="color:#987b42;">${escapeHtml(whatsappNumber)}</a></p>
        <h2 style="margin:0 0 12px;font-size:17px;font-weight:600;">Leave a review</h2>
        <ul style="padding-left:20px;line-height:1.6;">${reviews.map((review) => review.html).join("")}</ul>
        <p style="margin:28px 0 0;color:#666;line-height:1.6;">Thank you for choosing Imperial US.</p>
      </div>
    </div>
  </body>
</html>`,
        text: [
          "Thank you for your order.",
          `Order number: ${order.orderNumber}`,
          "",
          "Need help with your order?",
          "If something isn't right with your purchase, we're here to help. Message us on WhatsApp and we'll do our best to resolve it.",
          `WhatsApp: ${whatsappNumber} (${whatsappUrl})`,
          "",
          "We'd love to hear what you think:",
          ...reviews.map((review) => review.text),
          "",
          `Order total: ${formatPKR(order.total)}`,
          "",
          "Thank you for choosing Imperial US.",
        ].join("\n"),
      },
      { idempotencyKey: `order-completion/${order.orderId}` }
    );
  } catch (error) {
    console.error("Order completion email request failed.", {
      orderNumber: order.orderNumber,
      error: error instanceof Error ? error.message : "Unknown network error.",
    });
    return false;
  }

  if (result.error) {
    console.error("Order completion email was rejected by Resend.", {
      orderNumber: order.orderNumber,
      error: result.error.message,
    });
    return false;
  }

  return true;
}
