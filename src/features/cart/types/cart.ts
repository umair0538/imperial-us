export interface CartProduct {
  id: string;
  slug: string;
  name: string;
  heroImage: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  launchingSoon: boolean;
  stock: number;
  type: "watch" | "sunglasses" | "belt";
  variantId?: string;
  waistSize?: number;
}

export interface CartItem {
  id: string;
  quantity: number;
  product: CartProduct;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  discount: number;
  itemCount: number;
}