"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import styles from "./CheckoutChoiceDialog.module.css";

interface CheckoutChoiceDialogProps {
  checkoutUrl: string;
  open: boolean;
  onClose: () => void;
  onNavigate?: () => void;
}

export default function CheckoutChoiceDialog({
  checkoutUrl,
  open,
  onClose,
  onNavigate,
}: CheckoutChoiceDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const guestCheckoutUrl = `${checkoutUrl}${checkoutUrl.includes("?") ? "&" : "?"}guest=1`;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleNavigation() {
    onNavigate?.();
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label="Checkout options"
      onClose={onClose}
      onClick={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < bounds.left
          || event.clientX > bounds.right
          || event.clientY < bounds.top
          || event.clientY > bounds.bottom
        ) {
          event.currentTarget.close();
        }
      }}
    >
      <button
        type="button"
        className={styles.close}
        aria-label="Close checkout options"
        onClick={() => dialogRef.current?.close()}
      >
        ×
      </button>
      <p>Sign in to use your account, or continue without creating one.</p>
      <div className={styles.actions}>
        <Link
          className={`${styles.button} ${styles.primary}`}
          href={`/login?next=${encodeURIComponent(checkoutUrl)}`}
          onClick={handleNavigation}
        >
          Log in
        </Link>
        <Link
          className={styles.button}
          href={guestCheckoutUrl}
          onClick={handleNavigation}
        >
          Continue as guest
        </Link>
      </div>
    </dialog>
  );
}
