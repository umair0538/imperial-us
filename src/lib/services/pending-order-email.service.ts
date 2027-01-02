import "server-only";

import { Resend } from "resend";
import { formatPKR } from "@/lib/utils/format-pkr";

export type PendingOrderEmail = {
  id: string;
  name: string;
  address: string;
  phone: string;
  status: string;
  amount: number;
  createdAt: string;
  items: string[];
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatCreatedAt(value: string) {
  return `${new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value))} UTC`;
}

export async function sendPendingOrdersEmail(orders: PendingOrderEmail[]) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is missing.");
  }

  const htmlOrders = orders.map((order) => {
    const items = order.items.length > 0
      ? `<ul>${order.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
      : "<p>No item details</p>";

    return `<section style="margin:0 0 24px;padding:20px;border:1px solid #e8e4dc;">
      <h2 style="margin:0 0 12px;font-size:18px;">Order ${escapeHtml(order.id)}</h2>
      <p><strong>Name:</strong> ${escapeHtml(order.name || "Not provided")}</p>
      <p><strong>Address:</strong> ${escapeHtml(order.address || "Not provided")}</p>
      <p><strong>Phone:</strong> ${escapeHtml(order.phone || "Not provided")}</p>
      <p><strong>Status:</strong> ${escapeHtml(order.status)}</p>
      <p><strong>Amount:</strong> ${escapeHtml(formatPKR(order.amount))}</p>
      <p><strong>Created (UTC):</strong> ${escapeHtml(formatCreatedAt(order.createdAt))}</p>
      <h3 style="margin:16px 0 8px;font-size:15px;">Items</h3>
      ${items}
    </section>`;
  }).join("");

  const textOrders = orders.map((order) => [
    `Order ${order.id}`,
    `Name: ${order.name || "Not provided"}`,
    `Address: ${order.address || "Not provided"}`,
    `Phone: ${order.phone || "Not provided"}`,
    `Status: ${order.status}`,
    `Amount: ${formatPKR(order.amount)}`,
    `Created (UTC): ${formatCreatedAt(order.createdAt)}`,
    "Items:",
    ...(order.items.length > 0
      ? order.items.map((item) => `- ${item}`)
      : ["- No item details"]),
  ].join("\n")).join("\n\n");

  const resend = new Resend(apiKey);
  const result = await resend.emails.send({
    from: "Imperial US <noreply@updates.shopimperialus.com>",
    to: ["umair0538@gmail.com"],
    subject: "Pending Order",
    html: `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#f7f6f3;color:#222;font-family:Arial,sans-serif;">
    <main style="margin:0 auto;max-width:640px;padding:32px 16px;">
      <h1 style="font-size:24px;font-weight:500;">Pending Orders</h1>
      ${htmlOrders}
    </main>
  </body>
</html>`,
    text: `Pending Orders\n\n${textOrders}`,
  });

  if (result.error) {
    throw new Error(result.error.message);
  }
}
