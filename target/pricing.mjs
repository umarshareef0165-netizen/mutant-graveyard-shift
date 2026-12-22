// Sample target module: pricing / discount / coupon rules.
// Created during the hackathon window as the mutation victim codebase.
// Baseline tests are typical happy-path tests; surviving mutants are the
// blind spots the night crew exists to find. Labelled sample, not production.
export function discountRate(subtotal, isMember) {
  if (subtotal >= 200) return isMember ? 0.20 : 0.15;
  if (subtotal >= 100) return isMember ? 0.12 : 0.10;
  if (subtotal >= 50) return 0.05;
  return 0;
}
export function totalWithTax(subtotal, isMember, taxRate = 0.08) {
  const discounted = subtotal * (1 - discountRate(subtotal, isMember));
  return Math.round(discounted * (1 + taxRate) * 100) / 100;
}
export function isReturnable(daysSincePurchase, opened) {
  return daysSincePurchase <= 30 && !opened;
}
export function shippingFee(weightKg, express) {
  const base = weightKg > 10 ? 25 : weightKg > 2 ? 12 : 5;
  return express ? base * 2 : base;
}
export function couponDiscount(subtotal, coupon) {
  if (coupon === "SAVE10" && subtotal >= 40) return subtotal * 0.10;
  if (coupon === "SAVE20" && subtotal >= 120) return subtotal * 0.20;
  if (coupon === "FLAT15" && subtotal >= 75) return 15;
  if (coupon === "WELCOME" && subtotal > 0) return Math.min(10, subtotal * 0.25);
  return 0;
}
export function bulkUnitPrice(unitPrice, quantity) {
  if (quantity >= 100) return unitPrice * 0.70;
  if (quantity >= 50) return unitPrice * 0.80;
  if (quantity >= 20) return unitPrice * 0.90;
  if (quantity >= 10) return unitPrice * 0.95;
  return unitPrice;
}
export function priceMatchRefund(paidPrice, competitorPrice, daysSincePurchase) {
  if (daysSincePurchase > 14) return 0;
  if (competitorPrice >= paidPrice) return 0;
  const diff = paidPrice - competitorPrice;
  return diff > 5 ? diff : 0;
}
export function giftWrapFee(itemCount, premium) {
  if (itemCount <= 0) return 0;
  const perItem = premium ? 4.5 : 2.5;
  const total = itemCount * perItem;
  return total > 20 ? 20 : total;
}
export function loyaltyPrice(subtotal, points) {
  const redeemable = Math.min(points, Math.floor(subtotal * 10));
  const credit = redeemable / 100;
  return Math.max(0, subtotal - credit);
}
export function installmentMonthly(total, months, apr) {
  if (months <= 1) return total;
  const monthlyRate = apr / 12;
  if (monthlyRate === 0) return total / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return (total * monthlyRate * factor) / (factor - 1);
}
export function clearancePrice(price, daysOnShelf, damaged) {
  let rate = 0;
  if (daysOnShelf >= 90) rate = 0.50;
  else if (daysOnShelf >= 60) rate = 0.35;
  else if (daysOnShelf >= 30) rate = 0.20;
  if (damaged && rate < 0.60) rate = rate + 0.15;
  return price * (1 - rate);
}
export function minOrderMet(subtotal, isMember, hasCoupon) {
  if (isMember) return subtotal >= 15;
  if (hasCoupon) return subtotal >= 25;
  return subtotal >= 35;
}
