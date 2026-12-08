/**
 * Formats integer paise into Indian Rupee currency string.
 * Example: 249900 -> "₹2,499", 149950 -> "₹1,499.50"
 */
export function formatPaiseToINR(paise: number): string {
  const safePaise = Math.max(0, Math.round(paise));
  const rupees = safePaise / 100;
  const hasDecimals = safePaise % 100 !== 0;

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(rupees);
}

/**
 * Calculates integer discount percentage from MRP and selling price in paise.
 */
export function calculateDiscountPercent(mrpPaise: number, pricePaise: number): number {
  if (mrpPaise <= 0 || pricePaise >= mrpPaise) return 0;
  return Math.round(((mrpPaise - pricePaise) / mrpPaise) * 100);
}
