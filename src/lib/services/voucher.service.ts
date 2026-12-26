import type { CartItem } from "@/features/cart/types/cart";
import { VoucherRepository } from "@/lib/repositories/voucher.repository";
import { getDiscountedPriceAmount } from "@/lib/utils/product-pricing";

export interface VoucherQuote {
  voucherId: string;
  code: string;
  discountPercent: number;
  quantity: number;
  discountAmount: number;
  allocations: Record<string, number>;
}

export class VoucherService {
  static async quote(code: string, items: CartItem[]) {
    const voucher = await VoucherRepository.findByCode(code);

    if (!voucher) {
      return {
        success: false as const,
        message: "This voucher is invalid or no longer available.",
      };
    }

    const eligibleItems = items
      .map((item, index) => ({
        item,
        index,
        salePriceCents: Math.round(item.product.price * 100),
      }))
      .filter(({ item, salePriceCents }) =>
        salePriceCents > 0
        && (voucher.isOpen || item.product.type === voucher.productType)
      )
      .sort((a, b) =>
        b.salePriceCents - a.salePriceCents || a.index - b.index
      );

    const allocations: Record<string, number> = {};
    let remainingQuantity = voucher.remainingQuantity;
    let quantity = 0;
    let discountCents = 0;

    for (const { item, salePriceCents } of eligibleItems) {
      if (remainingQuantity === 0) break;
      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        throw new Error(`Invalid quantity for cart item ${item.id}.`);
      }

      const discountedQuantity = Math.min(item.quantity, remainingQuantity);
      const discountedUnitPriceCents = getDiscountedPriceAmount(
        salePriceCents,
        voucher.discountPercent
      );
      const perItemDiscountCents =
        salePriceCents - discountedUnitPriceCents;

      if (perItemDiscountCents <= 0) continue;

      allocations[item.id] = discountedQuantity;
      quantity += discountedQuantity;
      discountCents += perItemDiscountCents * discountedQuantity;
      remainingQuantity -= discountedQuantity;
    }

    if (quantity === 0) {
      return {
        success: false as const,
        message: "This voucher does not apply to any items in your order.",
      };
    }

    return {
      success: true as const,
      quote: {
        voucherId: voucher.id,
        code: code.trim().toUpperCase(),
        discountPercent: voucher.discountPercent,
        quantity,
        discountAmount: discountCents / 100,
        allocations,
      } satisfies VoucherQuote,
    };
  }
}
