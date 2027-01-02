This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Authentication setup

Account creation and login use Supabase email/password authentication. Configure these values in `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

In Supabase Authentication settings, add `http://localhost:3000/auth/confirm` and the production equivalent (for example, `https://your-domain.com/auth/confirm`) to the allowed redirect URLs. Email confirmation may remain enabled; the confirmation link signs the user in and sends them to `/account`. Password reset emails use the same callback and continue to `/reset-password`.

To support confirmation links opened in a different browser or email app, replace the `{{ .ConfirmationURL }}` link in the **Confirm sign up** email template with:

```html
<a href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=email">Confirm email address</a>
```

To let password reset links work when opened in a different browser or email app, replace the `{{ .ConfirmationURL }}` link in the **Reset Password** email template in Supabase with a direct link to the app callback using the token hash:

```html
<a href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=recovery">Reset password</a>
```

The callback verifies confirmation (`email`) and recovery token hashes on the server, and also accepts the standard PKCE code callback.

## Catalogue setup

Run the SQL files in `supabase/migrations/` in filename order using the Supabase SQL Editor (or your normal migration workflow). The second migration seeds the four collections and all 12 products, including their existing public image and video paths. The storefront reads the catalogue from Supabase after these migrations are applied.

Guest checkout requires the guest-order and guest-cart migrations and a server-only `SUPABASE_SECRET_KEY` (or legacy `SUPABASE_SERVICE_ROLE_KEY`) in `.env.local` and deployment settings. Never expose this key with a `NEXT_PUBLIC_` prefix. Guest cart contents are stored server-side and associated with a 30-day HttpOnly cookie; cart items merge into an account cart after login. Checkout displays the order reference after a successful purchase.

Order confirmation emails are sent to the checkout email for guest and signed-in orders through Resend. Set the server-only `RESEND_API_KEY` in `.env.local` and deployment settings, and verify `updates.shopimperialus.com` in Resend before sending from `noreply@updates.shopimperialus.com`. Email delivery failures are logged and do not undo a placed order.

## Order completion

Apply `supabase/migrations/20270102120000_allow_guest_reviews.sql` and `supabase/migrations/20270102133000_add_review_discovery_source.sql` to enable guest reviews and store optional review discovery sources. Configure a strong, server-only `INTERNAL_API_SECRET` in `.env.local` and deployment settings. Call `POST /api/internal/orders/complete` with `Authorization: Bearer <INTERNAL_API_SECRET>` and a JSON body containing the order ID:

```bash
curl -X POST http://localhost:3000/api/internal/orders/complete \
  -H "Authorization: Bearer $INTERNAL_API_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"orderId":"<order-uuid>"}'
```

The endpoint marks the order delivered, records its delivery event, and sends a thank-you email with a signed review link for each item. Review links work without an account and expire 90 days after delivery. Repeated calls are safe to retry; email delivery failures return an error without reverting the delivery status.

## Vouchers

Apply `supabase/migrations/20261225020000_add_vouchers.sql` before using checkout vouchers. Vouchers are currently provisioned in the Supabase SQL Editor; there is no voucher-management screen.

```sql
INSERT INTO public.vouchers (code, discount_percent, is_open, product_type, quantity)
VALUES
  ('STORE10', 10, true, NULL, 20),
  ('BELT15', 15, false, 'belt', 3);
```

Voucher codes are case-insensitive at checkout. `quantity` is the total number of individual items the voucher can discount across all customers and orders; `quantity_used` is maintained automatically. Open vouchers apply store-wide. Closed vouchers require one `product_type` (`watch`, `sunglasses`, or `belt`). When eligible cart quantity exceeds the remaining voucher quantity, checkout discounts the highest-priced eligible units first. Set `is_active` to `false` to disable a code.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
