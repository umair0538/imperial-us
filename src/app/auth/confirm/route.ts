import { type NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const tokenType = requestUrl.searchParams.get("type");
  const isRecoveryToken = tokenHash !== null && tokenType === "recovery";
  const isEmailToken = tokenHash !== null && tokenType === "email";
  const hasSupportedTokenHash = isRecoveryToken || isEmailToken;
  const next = isRecoveryToken
    ? "/reset-password"
    : requestUrl.searchParams.get("next") ?? "/account";
  const isPasswordReset = isRecoveryToken || next === "/reset-password";
  const errorType = isPasswordReset ? "password-reset" : "confirmation";

  if (
    (!code && !hasSupportedTokenHash)
    || !next.startsWith("/")
    || next.startsWith("//")
  ) {
    return NextResponse.redirect(new URL(`/login?error=${errorType}`, request.url));
  }

  const redirectUrl = new URL(next, requestUrl);
  if (redirectUrl.origin !== requestUrl.origin) {
    return NextResponse.redirect(new URL(`/login?error=${errorType}`, request.url));
  }

  const response = NextResponse.redirect(redirectUrl);
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const authResult =
    tokenHash !== null && (tokenType === "recovery" || tokenType === "email")
      ? await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: tokenType,
      })
      : code !== null
        ? await supabase.auth.exchangeCodeForSession(code)
        : null;
  if (!authResult || authResult.error) {
    return NextResponse.redirect(new URL(`/login?error=${errorType}`, request.url));
  }

  return response;
}
