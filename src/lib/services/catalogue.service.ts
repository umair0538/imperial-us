import "server-only";
import { unstable_cache } from "next/cache";
import type { Product } from "@/types/catalogue";
import { CatalogueRepository } from "@/lib/repositories/catalogue.repository";

const CATALOGUE_CACHE_SECONDS = 300;
const deploymentCacheKey = process.env.VERCEL_DEPLOYMENT_ID ?? "local";

const getCachedProductBySlug = unstable_cache(
  async (slug: string) => CatalogueRepository.getProductBySlug(slug),
  ["catalogue-product-v1", deploymentCacheKey],
  { revalidate: CATALOGUE_CACHE_SECONDS, tags: ["catalogue"] }
);

const getCachedSitemapProductSlugs = unstable_cache(
  async () => CatalogueRepository.getSitemapProductSlugs(),
  ["catalogue-sitemap-products-v1", deploymentCacheKey],
  { revalidate: CATALOGUE_CACHE_SECONDS, tags: ["catalogue"] }
);

const getCachedCollectionBySlug = unstable_cache(
  async (slug: string) => CatalogueRepository.getCollectionBySlug(slug),
  ["catalogue-collection-v1", deploymentCacheKey],
  { revalidate: CATALOGUE_CACHE_SECONDS, tags: ["catalogue"] }
);

const getCachedProductsByCollectionSlug = unstable_cache(
  async (slug: string) => CatalogueRepository.getProductsByCollectionSlug(slug),
  ["catalogue-products-by-collection-v1", deploymentCacheKey],
  { revalidate: CATALOGUE_CACHE_SECONDS, tags: ["catalogue"] }
);

const getCachedProductsByType = unstable_cache(
  async (type: string) => CatalogueRepository.getProductsByType(type),
  ["catalogue-products-by-type-v1", deploymentCacheKey],
  { revalidate: CATALOGUE_CACHE_SECONDS, tags: ["catalogue"] }
);

export class CatalogueService {
  static async getSitemapProductSlugs() {
    return getCachedSitemapProductSlugs();
  }

  static async getProductBySlug(slug: string) {
    return getCachedProductBySlug(slug);
  }

  static async getCollectionBySlug(slug: string) {
    return getCachedCollectionBySlug(slug);
  }

  static async getProductsByCollectionSlug(slug: string) {
    return getCachedProductsByCollectionSlug(slug);
  }

  static async getRelatedProducts(product: Product) {
    const related = await getCachedProductsByCollectionSlug(product.collection);

    return related.filter((item) => item.id !== product.id)
      .slice(0, 3);
  }

  static async getProductsByType(type: string) {
    return getCachedProductsByType(type);
  }
}
