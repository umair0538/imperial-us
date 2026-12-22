import ProductHero from "@/components/product/ProductHero";
import ProductSpecs from "@/components/product/ProductSpecs";
import RelatedProducts from "@/components/product/RelatedProducts";
import { CatalogueService } from "@/lib/services/catalogue.service";
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    waistSize?: string | string[];
  }>;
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

  return (
    <main>
      <ProductHero 
        key={product.id}
        product={product} 
        initialWaistSize={initialWaistSize}
      />
      <ProductSpecs product={product} />
      <RelatedProducts relatedProducts={relatedProducts} />
    </main>
  );
}
