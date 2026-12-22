// Sample target: refunds / warranty / exchange rules.
export function refundAmount(paid, daysSincePurchase, opened, defective) {
  if (defective) return paid;
  if (daysSincePurchase > 60) return 0;
  if (daysSincePurchase <= 30 && !opened) return paid;
  if (daysSincePurchase <= 30 && opened) return Math.round(paid * 0.85 * 100) / 100;
  return Math.round(paid * 0.6 * 100) / 100;
}
export function restockingFee(paid, category, opened) {
  if (!opened) return 0;
  if (category === "electronics") return Math.round(paid * 0.15 * 100) / 100;
  if (category === "furniture") return Math.round(paid * 0.2 * 100) / 100;
  return Math.round(paid * 0.05 * 100) / 100;
}
export function warrantyCovered(monthsSincePurchase, warrantyMonths, accidentalDamage, hasProtectionPlan) {
  if (accidentalDamage && !hasProtectionPlan) return false;
  return monthsSincePurchase <= warrantyMonths;
}
export function exchangeAllowed(daysSincePurchase, sameCategory, priceDifference) {
  if (daysSincePurchase > 45) return false;
  if (!sameCategory && Math.abs(priceDifference) > 20) return false;
  return daysSincePurchase >= 0;
}
export function partialRefund(paid, itemsReturned, itemsTotal, shippingPaid) {
  if (itemsTotal <= 0) return 0;
  const fraction = itemsReturned / itemsTotal;
  const goods = paid * fraction;
  return itemsReturned === itemsTotal ? goods + shippingPaid : goods;
}
export function refundMethod(daysSincePurchase, paidByCard) {
  if (!paidByCard) return "store-credit";
  if (daysSincePurchase <= 90) return "original-card";
  return "store-credit";
}
export function refundTimelineDays(method, isInternational) {
  let days = method === "original-card" ? 7 : 2;
  if (isInternational) days = days + 5;
  return days;
}
export function chargebackRisk(refundCount90Days, totalSpend, disputeCount) {
  let score = refundCount90Days * 10 + disputeCount * 25;
  if (totalSpend >= 1000) score = score - 15;
  if (score < 0) score = 0;
  return score > 100 ? 100 : score;
}
export function giftReturnValue(pricePaid, hasReceipt, daysSincePurchase) {
  if (hasReceipt) return pricePaid;
  if (daysSincePurchase > 30) return 0;
  return Math.round(pricePaid * 0.8 * 100) / 100;
}
export function repairOrReplace(repairCost, replacementCost, repairCount) {
  if (repairCount >= 3) return "replace";
  return repairCost >= replacementCost * 0.7 ? "replace" : "repair";
}
