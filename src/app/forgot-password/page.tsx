import type { Metadata } from "next";
import PasswordRecoveryForm from "@/components/auth/PasswordRecoveryForm";
import styles from "@/app/auth/auth.module.css";

export const metadata: Metadata = {
  title: "Forgot Password",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ForgotPasswordPage() {
  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="forgot-password-title">
        <span className={styles.eyebrow}>Imperial US</span>
        <h1 id="forgot-password-title">Forgot your password?</h1>
        <p>Enter your email address and we’ll send you a link to reset your password.</p>
        <PasswordRecoveryForm mode="request" />
      </section>
    </main>
  );
}
