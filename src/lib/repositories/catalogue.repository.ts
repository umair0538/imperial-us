import { catalogueClient } from "@/lib/supabase/catalogue";
import type { Collection, Product } from "@/types/catalogue";

export type MediaRow = {
  kind: "image" | "video";
  path: string;
  thumbnail_path: string | null;
  position: number;
};

export type ProductRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  product_type: Product["type"];
  price_amount: number;
  hero_image: string;
  stock: number;
  specifications: Record<string, string>;
  collections: { slug: string } | { slug: string }[];
  product_variants: { id: string; waist_size: number; stock: number }[];
  product_media: MediaRow[];
};

export type CollectionRow = {
  id: string;
  slug: string;
  name: string;
  title: string;
  subtitle: string;
  description: string;
  hero_image: string;
};

export class CatalogueRepository {

  static async getSitemapProductSlugs() {
    const supabase = catalogueClient;

    const { data, error } = await supabase
      .from("products")
      .select("slug")
      .eq("is_active", true);

    if (error) throw new Error(`Unable to load product sitemap entries: ${error.message}`);

    return data.map(({ slug }) => slug);
  }

  static async getProductBySlug(slug: string) {
    const supabase = catalogueClient;

    const { data, error } = await supabase
      .from("products")
      .select(`
        id, 
        slug, 
        name, 
        description, 
        product_type, 
        price_amount, 
        hero_image, 
        stock,
        specifications, 
        collections!inner(slug), 
        product_variants(id, waist_size, stock),
        product_media(
          kind, 
          path, 
          thumbnail_path, 
          position
        )
      `)
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();
    
    if (error) throw new Error(`Unable to load product: ${error.message}`);
    return data ? CatalogueRepository.productFromRow(data) : null;
  }

  static async getCollectionBySlug(slug: string) {
    const supabase = catalogueClient;

    const { data, error } = await supabase
      .from("collections")
      .select(`
        id, 
        slug, 
        name, 
        title, 
        subtitle, 
        description, 
        hero_image
      `)
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();
    
      if (error) throw new Error(`Unable to load collection: ${error.message}`);
      return data ? CatalogueRepository.collectionFromRow(data) : null;
  }

  static async getProductsByCollectionSlug(slug: string) {
    const supabase = catalogueClient;

    const { data, error } = await supabase
      .from("products")
      .select(`
        id, 
        slug, 
        name, 
        description, 
        product_type, 
        price_amount, 
        hero_image, 
        stock,
        specifications, 
        collections!inner(slug), 
        product_variants(id, waist_size, stock),
        product_media(
          kind, 
          path, 
          thumbnail_path, 
          position
        )
      `)
      .eq("collections.slug", slug)
      .eq("is_active", true)
      .order("created_at");
      
    if (error) throw new Error(`Unable to load products: ${error.message}`);

    const products = []

    for (let i = 0; i < data.length; i++) {
      products.push(CatalogueRepository.productFromRow(data[i]))
    }

    return products;
  }

  static async getProductsByType(type: string) {
    const supabase = catalogueClient;

    const { data, error } = await supabase
      .from("products")
      .select(`
        id, 
        slug, 
        name, 
        description, 
        product_type, 
        price_amount, 
        hero_image, 
        stock,
        specifications, 
        collections!inner(slug), 
        product_variants(id, waist_size, stock),
        product_media(
          kind, 
          path, 
          thumbnail_path, 
          position
        )
      `)
      .eq("product_type", type)
      .eq("is_active", true)
      .order("created_at");
      
    if (error) throw new Error(`Unable to load products: ${error.message}`);

    const products = []

    for (let i = 0; i < data.length; i++) {
      products.push(CatalogueRepository.productFromRow(data[i]))
    }

    return products;
  }

  private static productFromRow(row: ProductRow): Product {
    console.log(row);
    const collection = Array.isArray(row.collections)
      ? row.collections[0]
      : row.collections;
    if (!collection) {
      throw new Error(`Product ${row.id} has no associated collection.`);
    }

    const media = [...row.product_media].sort((a, b) => a.position - b.position);
    return {
      id: row.id, slug: row.slug, name: row.name, collection: collection.slug,
      price: row.price_amount / 100, description: row.description, heroImage: row.hero_image,
      type: row.product_type, specifications: row.specifications,
      images: media.filter((item) => item.kind === "image").map((item) => item.path),
      videos: media.filter((item) => item.kind === "video").map((item) => ({ src: item.path, thumbnail: item.thumbnail_path ?? "" })),
      stock: row.stock,
      variants: (row.product_variants ?? [])
        .map((variant: { id: string; waist_size: number; stock: number }) => ({
          id: variant.id,
          waistSize: variant.waist_size,
          stock: variant.stock,
        }))
        .sort((a: { waistSize: number }, b: { waistSize: number }) => a.waistSize - b.waistSize),
    };
  }

  private static collectionFromRow(row: CollectionRow): Collection {
    return { id: row.id, slug: row.slug, name: row.name, title: row.title, subtitle: row.subtitle, description: row.description, heroImage: row.hero_image };
  }
}