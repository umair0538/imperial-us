import { notFound } from "next/navigation";
import { CatalogueService } from "@/lib/services/catalogue.service";
import { createPageMetadata } from "@/lib/seo/page-metadata";
import { ProductCardProduct } from "@/components/product/ProductCard";
import ProductGrid from "@/components/product/ProductGrid";

interface Props {
  params: Promise<{
    category: string;
  }>;
}

const titles: Record<string, string> = {
  belt: "Men's Leather Belts in Pakistan",
  watch: "Men's Watches in Pakistan",
  sunglasses: "Men's Sunglasses in Pakistan"
}

const descriptions: Record<string, string> = {
  belt: "Explore premium men's leather belts in Pakistan from Imperial US, with refined options for formal and everyday style.",
  watch: "Discover premium men's watches in Pakistan from Imperial US, selected for timeless style and everyday wear.",
  sunglasses: "Explore premium men's sunglasses in Pakistan from Imperial US, with considered designs for everyday style.",
};

export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props) {
  const { category } = await params;
  const title = titles[category];
  const description = descriptions[category];

  if (!title || !description) notFound();

  const products = await CatalogueService.getProductsByType(category);

  return createPageMetadata({
    title,
    description,
    path: `/products/list/${category}`,
    image: products[0]?.heroImage,
  });
}

export default async function ProductsPage({ params }: Props) {
  const { category } = await params;

  const title = titles[category];

  if (!title) notFound();

  const products = await CatalogueService.getProductsByType(category);

  if (!products) notFound();

  const productList: ProductCardProduct[] = [];

  products.map((product) => (
    productList.push({
        id: product.id,
        name: product.name,
        slug: product.slug,
        type: product.type,
        price: product.price,
        originalPrice: product.originalPrice,
        discountPercent: product.discountPercent,
        launchingSoon: product.launchingSoon,
        heroImage: category === "watch" || category === "belt" || category === "sunglasses" ? product.heroImage : undefined,
        images: product.images
    })
  ));

  return (
    <main>
        <ProductGrid products={productList} title={title}/>
    </main>
  );
}
