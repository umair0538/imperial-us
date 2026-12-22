import type { MetadataRoute } from "next";
import { CatalogueService } from "@/lib/services/catalogue.service";
import { articles } from "@/data/articles";
import { navigation } from "@/data/navigation";

const siteUrl = "https://www.shopimperialus.com";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const collectionNavigation = navigation.find(
    (item) => item.label === "Collections"
  );
  if (
    !collectionNavigation
    || !("dropdown" in collectionNavigation)
    || !collectionNavigation.dropdown
  ) {
    throw new Error("Collection links are missing from the site navigation.");
  }

  const productSlugs = await CatalogueService.getSitemapProductSlugs();

  const publicPaths = [
    "/",
    "/about",
    "/contact",
    "/faq",
    "/shipping",
    "/returns",
    "/warranty",
    "/journal",
    "/products/list/watch",
    "/products/list/sunglasses",
    "/products/list/belt",
    ...collectionNavigation.dropdown.map((collection) => collection.href),
    ...productSlugs.map((slug) => `/products/${slug}`),
    ...articles.map((article) => `/journal/${article.slug}`),
  ];

  return publicPaths.map((path) => ({
    url: new URL(path, siteUrl).toString(),
  }));
}
