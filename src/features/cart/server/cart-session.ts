import "server-only";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { CartOwner } from "@/lib/repositories/cart.repository";

const GUEST_CART_COOKIE = "imperial_guest_cart";
const GUEST_CART_MAX_AGE = 60 * 60 * 24 * 30;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function getCartOwner(
  createGuestCart = false
): Promise<CartOwner | null> {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(GUEST_CART_COOKIE)?.value;
  const guestCartId = cookieValue && UUID_PATTERN.test(cookieValue)
    ? cookieValue
    : null;

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  const isUnauthenticated =
    error?.name === "AuthSessionMissingError"
    || error?.status === 400
    || error?.status === 401;

  if (error && !isUnauthenticated) {
    throw new Error("Unable to verify cart owner.", { cause: error });
  }

  const authenticatedUser = isUnauthenticated ? null : user;

  if (authenticatedUser) {
    if (guestCartId) {
      const { error: mergeError } = await createAdminClient().rpc(
        "merge_guest_cart_into_user",
        {
          p_guest_cart_id: guestCartId,
          p_user_id: authenticatedUser.id,
        }
      );

      if (mergeError) {
        throw new Error("Unable to merge guest cart.", { cause: mergeError });
      }
    }

    if (cookieValue) cookieStore.delete(GUEST_CART_COOKIE);
    return { userId: authenticatedUser.id };
  }

  if (cookieValue && !guestCartId) cookieStore.delete(GUEST_CART_COOKIE);
  if (guestCartId) return { guestCartId };
  if (!createGuestCart) return null;

  const newGuestCartId = randomUUID();
  cookieStore.set(GUEST_CART_COOKIE, newGuestCartId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: GUEST_CART_MAX_AGE,
  });

  return { guestCartId: newGuestCartId };
}

export async function clearGuestCartCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(GUEST_CART_COOKIE);
}
