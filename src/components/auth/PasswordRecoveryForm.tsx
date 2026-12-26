"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  requestPasswordReset,
  updatePassword,
  type AuthFormState,
} from "@/app/auth/actions";
import styles from "./AuthForm.module.css";

const initialState: AuthFormState = {};

export default function PasswordRecoveryForm({
  mode,
}: {
  mode: "request" | "reset";
}) {
  const isReset = mode === "reset";
  const [state, action, pending] = useActionState(
    isReset ? updatePassword : requestPasswordReset,
    initialState
  );

  return (
    <form action={action} className={styles.form} noValidate>
      {isReset ? (
        <>
          <label className={styles.field}>
            <span>New password</span>
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
            />
            <small>At least 8 characters.</small>
          </label>
          <label className={styles.field}>
            <span>Confirm new password</span>
            <input
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
            />
          </label>
        </>
      ) : (
        <label className={styles.field}>
          <span>Email address</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
      )}

      {state.error && <p className={styles.error} role="alert">{state.error}</p>}
      {state.message && <p className={styles.success} role="status">{state.message}</p>}

      <button className={styles.submit} type="submit" disabled={pending}>
        {pending ? "Please wait…" : isReset ? "Save new password" : "Send reset link"}
      </button>

      {state.message && isReset ? (
        <p className={styles.switch}>
          <Link href="/account">Continue to your account</Link>
        </p>
      ) : (
        <p className={styles.switch}>
          Remember your password? <Link href="/login">Sign in</Link>
        </p>
      )}
    </form>
  );
}
