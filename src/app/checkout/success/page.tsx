import Link from "next/link";
import { notFound } from "next/navigation";

interface CheckoutSuccessPageProps {
  searchParams: Promise<{
    orderNumber?: string | string[];
  }>;
}

export default async function CheckoutSuccessPage({
  searchParams,
}: CheckoutSuccessPageProps) {
  const { orderNumber } = await searchParams;
  if (
    typeof orderNumber !== "string"
    || !/^IMP-\d{8}-\d{6}$/.test(orderNumber)
  ) {
    notFound();
  }

  return (
    <main className="container min-h-screen pt-24 pb-24">
      <section className="mx-auto max-w-xl py-20 text-center">
        <p className="text-sm uppercase tracking-[.2em] text-[var(--gold)]">
          Order confirmed
        </p>
        <h1 className="mt-4 font-serif text-4xl">Thank you for your order</h1>
        <p className="mt-5 text-[var(--text-secondary)]">
          Your Cash on Delivery order has been received. Keep this reference for
          any questions about your order.
        </p>
        <p className="mt-6 font-medium" aria-label={`Order number ${orderNumber}`}>
          Order number: <span className="text-[var(--gold)]">{orderNumber}</span>
        </p>
        <Link className="mt-8 inline-block text-[var(--gold)]" href="/">
          Continue shopping
        </Link>
      </section>
    </main>
  );
}
