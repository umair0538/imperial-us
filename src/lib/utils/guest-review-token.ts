import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

const TOKEN_LIFETIME_MS = 90 * 24 * 60 * 60 * 1000;

function getTokenSecret() {
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret) {
    throw new Error("INTERNAL_API_SECRET is required to sign guest review links.");
  }
  return secret;
}

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createGuestReviewToken(
  orderItemId: string,
  deliveredAt: string
) {
  const deliveredAtMs = Date.parse(deliveredAt);
  if (!Number.isFinite(deliveredAtMs)) {
    throw new Error("Cannot sign guest review links without a valid delivery timestamp.");
  }

  const payload = Buffer.from(JSON.stringify({
    orderItemId,
    expiresAt: deliveredAtMs + TOKEN_LIFETIME_MS,
  })).toString("base64url");

  return `${payload}.${sign(payload, getTokenSecret())}`;
}

export function verifyGuestReviewToken(token: string) {
  const [payload, signature, ...extra] = token.split(".");
  if (!payload || !signature || extra.length > 0) {
    return null;
  }

  const expectedSignature = sign(payload, getTokenSecret());
  const supplied = Buffer.from(signature);
  const expected = Buffer.from(expectedSignature);
  if (
    supplied.length !== expected.length
    || !timingSafeEqual(supplied, expected)
  ) {
    return null;
  }

  try {
    const decoded: unknown = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );
    if (
      typeof decoded !== "object"
      || decoded === null
      || !("orderItemId" in decoded)
      || typeof decoded.orderItemId !== "string"
      || !("expiresAt" in decoded)
      || typeof decoded.expiresAt !== "number"
      || decoded.expiresAt <= Date.now()
    ) {
      return null;
    }

    return { orderItemId: decoded.orderItemId };
  } catch {
    return null;
  }
}
