import type { Metadata } from "next";
import PasswordRecoveryForm from "@/components/auth/PasswordRecoveryForm";
import styles from "@/app/auth/auth.module.css";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ResetPasswordPage() {
  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="reset-password-title">
        <span className={styles.eyebrow}>Imperial US</span>
        <h1 id="reset-password-title">Set a new password</h1>
        <p>Choose a new password for your account.</p>
        <PasswordRecoveryForm mode="reset" />
      </section>
    </main>
  );
}
