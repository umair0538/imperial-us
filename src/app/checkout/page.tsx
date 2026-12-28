import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { CartItem } from "@/features/cart/types/cart";
import CheckoutPageContent from "@/features/checkout/components/CheckoutPageContent";
import type { BuyNowSelection } from "@/features/checkout/types/checkout";
import { CatalogueRepository } from "@/lib/repositories/catalogue.repository";
import { createClient } from "@/lib/supabase/server";

interface CheckoutPageProps {
  searchParams: Promise<{
    buyNow?: string | string[];
    waistSize?: string | string[];
    guest?: string | string[];
  }>;
}

function BuyNowUnavailable({
  productSlug,
  message = "This product or selected size is no longer available.",
}: {
  productSlug: string;
  message?: string;
}) {
  return (
    <main className="container min-h-screen pt-24 pb-24">
      <div className="py-20 text-center">
        <p role="alert">{message}</p>
        <Link className="mt-4 inline-block text-[var(--gold)]" href={`/products/${productSlug}`}>
          Return to product
        </Link>
      </div>
    </main>
  );
}

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const query = await searchParams;

  if (query.buyNow === undefined) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    return (
      <main className="container min-h-screen pt-24 pb-24">
        <CheckoutPageContent isGuestCheckout={!user} />
      </main>
    );
  }

  if (typeof query.buyNow !== "string") notFound();

  const product = await CatalogueRepository.getProductBySlug(query.buyNow);
  if (!product) notFound();
  if (product.launchingSoon) {
    return (
      <BuyNowUnavailable
        productSlug={product.slug}
        message="This product is launching soon and cannot be purchased yet."
      />
    );
  }

  const waistSize = typeof query.waistSize === "string"
    ? Number(query.waistSize)
    : undefined;
  const variant = product.variants.find(
    (item) => item.waistSize === waistSize
  );
  const invalidWaistSize = query.waistSize !== undefined
    && (typeof query.waistSize !== "string" || !Number.isInteger(waistSize));

  if (
    invalidWaistSize
    || (product.type === "belt" && waistSize === undefined)
    || (product.type !== "belt" && query.waistSize !== undefined)
    || !variant
    || variant.stock < 1
  ) {
    return <BuyNowUnavailable productSlug={product.slug} />;
  }

  const buyNowSelection: BuyNowSelection = {
    productSlug: product.slug,
    ...(variant.waistSize === undefined ? {} : { waistSize: variant.waistSize }),
  };
  const returnParams = new URLSearchParams({ buyNow: product.slug });
  if (variant.waistSize !== undefined) {
    returnParams.set("waistSize", String(variant.waistSize));
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const isGuestCheckout = !user && query.guest === "1";
  if (!user && !isGuestCheckout) {
    redirect(`/login?next=${encodeURIComponent(`/checkout?${returnParams.toString()}`)}`);
  }

  const buyNowItem: CartItem = {
    id: `buy-now-${product.id}-${variant.id}`,
    quantity: 1,
    product: {
      id: product.id,
      slug: product.slug,
      name: product.name,
      heroImage: product.heroImage,
      price: product.price,
      originalPrice: product.originalPrice,
      discountPercent: product.discountPercent,
      launchingSoon: product.launchingSoon,
      stock: variant.stock,
      type: product.type,
      variantId: variant.id,
      ...(variant.waistSize === undefined ? {} : { waistSize: variant.waistSize }),
    },
  };

  return (
    <main className="container min-h-screen pt-24 pb-24">
      <CheckoutPageContent
        buyNowItem={buyNowItem}
        buyNowSelection={buyNowSelection}
        isGuestCheckout={isGuestCheckout}
      />
    </main>
  );
}