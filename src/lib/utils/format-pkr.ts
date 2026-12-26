export function formatPKR(amount: number): string {
  const formattedAmount = Math.abs(amount).toLocaleString("en-PK");
  return amount < 0 ? `- PKR ${formattedAmount}` : `PKR ${formattedAmount}`;
}
