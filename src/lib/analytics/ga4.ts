export const GA4_CURRENCY = "PKR";

export type Ga4EventName =
  | "view_item"
  | "select_item"
  | "select_color"
  | "select_size"
  | "buy_now_click"
  | "begin_checkout"
  | "purchase"
  | "whatsapp_click";

export interface Ga4Item {
  item_id: string;
  item_name: string;
  item_category?: string;
  item_variant?: string;
  price: number;
  quantity: number;
}

export interface Ga4Ecommerce {
  currency?: string;
  value?: number;
  transaction_id?: string;
  shipping?: number;
  tax?: number;
  item_list_name?: string;
  items: Ga4Item[];
}

export interface Ga4EventParameters {
  ecommerce?: Ga4Ecommerce;
  [parameter: string]: unknown;
}

declare global {
  interface Window {
    dataLayer: Array<Record<string, unknown>>;
  }
}

export function createGa4Item(
  product: {
    id: string;
    name: string;
    price: number;
    type?: string;
  },
  quantity = 1,
  variant?: string
): Ga4Item {
  return {
    item_id: product.id,
    item_name: product.name,
    ...(product.type ? { item_category: product.type } : {}),
    ...(variant ? { item_variant: variant } : {}),
    price: product.price,
    quantity,
  };
}

export function getGa4ItemsValue(items: Ga4Item[]): number {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}

export function trackGa4Event(
  event: Ga4EventName,
  parameters: Ga4EventParameters = {}
): void {
  if (typeof window === "undefined") return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({ ...parameters, event });
}
