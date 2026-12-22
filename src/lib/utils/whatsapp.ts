import type { Product } from "@/types/catalogue";
import { siteConfig } from "@/config/site";

export function getWhatsAppOrderLink(product: Product, waistSize?: number) {
  const message = `Hello,

I'm interested in ordering the ${product.name} from the ${product.collection} Collection.${waistSize === undefined ? "" : `\n\nWaist size: ${waistSize}`}

Could you please share:

• Availability
• Delivery Time
• Payment Options

Thank you.`;

  return `https://wa.me/${siteConfig.whatsapp.number}?text=${encodeURIComponent(message)}`;
}
