export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
  collection: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  launchingSoon: boolean;
  description: string;
  images: string[];
  videos: { src: string; thumbnail: string }[];
  heroImage: string;
  type: "watch" | "sunglasses" | "belt";
  specifications: Record<string, string>;
  variants: ProductVariant[];
}

export interface ProductVariant {
  id: string;
  waistSize?: number;
  stock: number;
}

export interface Collection {
  id: string;
  slug: string;
  name: string;
  title: string;
  subtitle: string;
  description: string;
  heroImage: string;
}
