"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useCartDrawer } from "../context/CartDrawerContext";
import { formatPKR } from "@/lib/utils/format-pkr";
import { createClient } from "@/lib/supabase/client";
import CheckoutChoiceDialog from "@/features/checkout/components/CheckoutChoiceDialog";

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
  const [showCheckoutChoice, setShowCheckoutChoice] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  async function handleCheckout() {
    if (isCheckingAuth) return;

    setCheckoutError("");
    setIsCheckingAuth(true);

    try {
      const { data: { user }, error } = await createClient().auth.getUser();
      if (error && error.name !== "AuthSessionMissingError") {
        console.error("Unable to check authentication before checkout:", error);
        setCheckoutError("Unable to verify your sign-in status. Please try again.");
        return;
      }

      if (user) {
        closeCart();
        router.push(checkoutHref);
      } else {
        setShowCheckoutChoice(true);
      }
    } catch (error) {
      console.error("Unable to check authentication before checkout:", error);
      setCheckoutError("Unable to verify your sign-in status. Please try again.");
    } finally {
      setIsCheckingAuth(false);
    }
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
            disabled={loading || isCheckingAuth || Boolean(checkoutBlockedMessage)}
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
            ) : isCheckingAuth ? (
              "Checking..."
            ) : (
              <>
                CHECKOUT
                <ArrowRight size={18} className="float-right"/>
              </>
            )}
          </button>
        )}
      </div>

      {checkoutError && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {checkoutError}
        </p>
      )}
      {checkoutBlockedMessage && (
        <p className="mt-3 text-sm text-amber-700" role="status">
          {checkoutBlockedMessage}
        </p>
      )}

      <CheckoutChoiceDialog
        checkoutUrl={checkoutHref}
        open={showCheckoutChoice}
        onClose={() => setShowCheckoutChoice(false)}
        onNavigate={closeCart}
      />
    </div>
  );
}