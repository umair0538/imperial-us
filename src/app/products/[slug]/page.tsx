import ProductHero from "@/components/product/ProductHero";
import ProductReviews from "@/components/product/ProductReviews";
import { CatalogueService } from "@/lib/services/catalogue.service";
import { ReviewService } from "@/lib/services/review.service";
import { createPageMetadata } from "@/lib/seo/page-metadata";
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export const revalidate = 300;

export function generateStaticParams() {
  return [];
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

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await CatalogueService.getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [reviewSummaryResult, reviews] = await Promise.all([
    ReviewService.getReviewSummary(product.id),
    ReviewService.getProductReviews(product.id),
  ]);

  return (
    <main>
      <ProductHero 
        key={product.id}
        product={product} 
        rating={reviewSummaryResult.data.total > 0
          ? reviewSummaryResult.data.average
          : undefined}
        reviewCount={reviewSummaryResult.data.total}
      />
      {reviewSummaryResult.data.total > 0 && (
        <ProductReviews
          reviewSummary={reviewSummaryResult.data}
          reviews={reviews}
        />
      )}
    </main>
  );
}
