"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useCartDrawer } from "../context/CartDrawerContext";
import { formatPKR } from "@/lib/utils/format-pkr";

interface CartSummaryProps {
  subtotal: number;
  shipping?: number;
  tax?: number;
  discount?: number;
  showCheckoutButton?: boolean;
  showCartButton?: boolean;
  checkoutHref?: string;
  cartHref?: string;
  loading?: boolean;
  checkoutBlockedMessage?: string;
}

export default function CartSummary({
  subtotal,
  shipping = 0,
  tax = 0,
  discount = 0,
  showCheckoutButton = true,
  showCartButton = true,
  checkoutHref = "/checkout",
  cartHref = "/cart",
  loading = false,
  checkoutBlockedMessage,
}: CartSummaryProps) {
  const total = subtotal + shipping + tax - discount;
  const router = useRouter();
  const { closeCart } = useCartDrawer();

  function handleCheckout() {
    closeCart();
    router.push(checkoutHref);
  }

  return (
    <div className="rounded-xl border p-6">
      <h2 className="mb-6 font-serif text-2xl">
        Order Summary
      </h2>

      <div className="space-y-4">

        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatPKR(subtotal)}</span>
        </div>

        <div className="flex justify-between">
          <span>Shipping</span>

          {shipping === 0 ? (
            <span>
              Calculated at checkout
            </span>
          ) : (
            <span>{formatPKR(shipping)}</span>
          )}
        </div>

        {discount > 0 && (
          <div className="flex justify-between text-green-500">
            <span>Discount</span>
            <span>{formatPKR(-discount)}</span>
          </div>
        )}

        {tax > 0 && (
          <div className="flex justify-between">
            <span>Tax</span>
            <span>{formatPKR(tax)}</span>
          </div>
        )}

        <div className="my-4 border-t" />

        <div className="flex justify-between text-lg font-semibold">
          <span>Total</span>

          <span>
            {formatPKR(total)}
          </span>
        </div>

      </div>

      <div className="flex gap-3">
        {showCartButton && (
          <Link
            href={cartHref}
            className="
              mt-8
              flex-1
              items-center
              justify-center
              gap-2
              rounded-lg
              border
              px-5
              py-4
              text-sm
              font-medium
              tracking-widest
              transition-all
              duration-200
              hover:[background-color:var(--gold)]
            "
            onClick={closeCart}
          >
            {loading ? (
              "Loading..."
            ) : (
              <>
                CART
                <ArrowRight size={18} className="float-right"/>
              </>
            )}
          </Link>
        )}

        {showCheckoutButton && (
          <button
            type="button"
            disabled={loading || Boolean(checkoutBlockedMessage)}
            onClick={handleCheckout}
            className="
              flex
              mt-8
              flex-1
              items-center
              justify-center
              gap-2
              rounded-lg
              border
              px-5
              py-4
              text-sm
              font-medium
              tracking-widest
              transition-all
              duration-200
              hover:[background-color:var(--gold)]
            "
          >
            {loading ? (
              "Loading..."
            ) : (
              <>
                CHECKOUT
                <ArrowRight size={18} className="float-right"/>
              </>
            )}
          </button>
        )}
      </div>

      {checkoutBlockedMessage && (
        <p className="mt-3 text-sm text-amber-700" role="status">
          {checkoutBlockedMessage}
        </p>
      )}

    </div>
  );
}