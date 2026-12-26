import ProductHero from "@/components/product/ProductHero";
import RelatedProducts from "@/components/product/RelatedProducts";
import { CatalogueService } from "@/lib/services/catalogue.service";
import { createPageMetadata } from "@/lib/seo/page-metadata";
import { createClient } from "@/lib/supabase/server";
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    waistSize?: string | string[];
  }>;
}

export async function generateMetadata({
  params,
}: Pick<Props, "params">) {
  const { slug } = await params;
  const product = await CatalogueService.getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return createPageMetadata({
    title: product.name,
    description: product.description,
    path: `/products/${product.slug}`,
    image: product.heroImage,
  });
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const product = await CatalogueService.getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const requestedWaistSize = typeof query.waistSize === "string"
    ? Number(query.waistSize)
    : undefined;
  const initialWaistSize = requestedWaistSize !== undefined
    && Number.isInteger(requestedWaistSize)
    && [30, 32, 34, 36, 38, 40, 42, 44, 46].includes(requestedWaistSize)
    ? requestedWaistSize
    : undefined;
  const relatedProducts = await CatalogueService.getRelatedProducts(product);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <main>
      <ProductHero 
        key={product.id}
        product={product} 
        initialWaistSize={initialWaistSize}
        isAuthenticated={Boolean(user)}
      />
      <RelatedProducts relatedProducts={relatedProducts} />
    </main>
  );
}
