export function getDiscountedPriceAmount(
  originalPriceAmount: number,
  discountPercent: number
) {
  return Math.round(originalPriceAmount * (100 - discountPercent) / 100);
}
