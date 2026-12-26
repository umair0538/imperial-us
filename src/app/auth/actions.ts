"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { getCartOwner } from "@/features/cart/server/cart-session";

export type AuthFormState = {
  error?: string;
  message?: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function credentials(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!emailPattern.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Your password must be at least 8 characters." };

  return { email, password };
}

function safeRedirectPath(formData: FormData) {
  const next = formData.get("next");
  if (
    typeof next !== "string"
    || !next.startsWith("/")
    || next.startsWith("//")
    || next.includes("\\")
  ) {
    return "/account";
  }

  const destination = new URL(next, "https://imperial-us.invalid");
  if (destination.origin !== "https://imperial-us.invalid") {
    return "/account";
  }

  return `${destination.pathname}${destination.search}${destination.hash}`;
}

export async function signIn(
  _: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const values = credentials(formData);
  if ("error" in values) return values;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(values);

  if (error) return { error: "Invalid email or password." };

  await getCartOwner();
  redirect(safeRedirectPath(formData));
}

export async function signUp(
  _: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const values = credentials(formData);
  if ("error" in values) return values;

  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 80) {
    return { error: "Enter a name between 2 and 80 characters." };
  }

  const next = safeRedirectPath(formData);
  const headerStore = await headers();
  const origin = headerStore.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL;
  if (!origin) return { error: "Unable to create your account. Please try again." };

  const emailRedirectTo = new URL("/auth/confirm", origin);
  emailRedirectTo.searchParams.set("next", next);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    ...values,
    options: {
      data: { full_name: name },
      emailRedirectTo: emailRedirectTo.toString(),
    },
  });

  if (error) return { error: error.message };
  if (data.session) {
    await getCartOwner();
    redirect(next);
  }

  return { message: "Check your inbox to confirm your email address, then sign in." };
}

export async function requestPasswordReset(
  _: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!emailPattern.test(email)) return { error: "Enter a valid email address." };

  const headerStore = await headers();
  const origin = headerStore.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL;
  if (!origin) {
    return { error: "Password reset is temporarily unavailable. Please try again later." };
  }

  const redirectTo = new URL("/auth/confirm", origin);
  redirectTo.searchParams.set("next", "/reset-password");

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: redirectTo.toString(),
  });

  if (error) {
    return { error: "Unable to send a password reset email. Please try again." };
  }

  return {
    message: "If an account exists for this email, you'll receive a password reset link shortly.",
  };
}

export async function updatePassword(
  _: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (password.length < 8) {
    return { error: "Your password must be at least 8 characters." };
  }
  if (password !== confirmPassword) {
    return { error: "Your passwords do not match." };
  }

  const supabase = await createClient();
  const { data: { user }, error: sessionError } = await supabase.auth.getUser();
  if (sessionError || !user) {
    return { error: "Your password reset link is invalid or has expired. Request a new one." };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { error: "Unable to update your password. Please try again." };
  }

  return { message: "Your password has been updated." };
}
