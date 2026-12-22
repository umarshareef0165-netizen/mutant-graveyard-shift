// Sample target: inventory / reorder / allocation rules.
export function stockStatus(units, reorderPoint) {
  if (units <= 0) return "out";
  if (units <= reorderPoint) return "low";
  if (units >= reorderPoint * 4) return "overstock";
  return "ok";
}
export function reorderQuantity(units, dailySales, leadDays, safetyDays) {
  const demand = dailySales * (leadDays + safetyDays);
  const needed = demand - units;
  if (needed <= 0) return 0;
  return Math.ceil(needed / 10) * 10;
}
export function allocationFor(orderQty, available, priority) {
  if (available <= 0) return 0;
  if (priority >= 8) return Math.min(orderQty, available);
  if (priority >= 5) return Math.min(orderQty, Math.floor(available * 0.7));
  return Math.min(orderQty, Math.floor(available * 0.4));
}
export function expiryMarkdown(price, daysToExpiry) {
  if (daysToExpiry < 0) return 0;
  if (daysToExpiry <= 2) return price * 0.4;
  if (daysToExpiry <= 7) return price * 0.7;
  if (daysToExpiry <= 14) return price * 0.85;
  return price;
}
export function warehouseUtilization(usedSlots, totalSlots) {
  if (totalSlots <= 0) return 0;
  return Math.round((usedSlots / totalSlots) * 1000) / 10;
}
export function canAcceptShipment(incoming, usedSlots, totalSlots, reserved) {
  const free = totalSlots - usedSlots - reserved;
  return incoming <= free && free > 0;
}
export function shrinkageRate(expected, counted) {
  if (expected <= 0) return 0;
  const lost = expected - counted;
  return lost > 0 ? Math.round((lost / expected) * 10000) / 100 : 0;
}
export function pickPriority(daysToExpiry, units, dailySales) {
  let score = 0;
  if (daysToExpiry <= 7) score = score + 50;
  else if (daysToExpiry <= 30) score = score + 25;
  if (dailySales >= 20) score = score + 30;
  else if (dailySales >= 5) score = score + 15;
  if (units < dailySales * 3) score = score + 20;
  return score;
}
export function cycleCountDue(lastCountDaysAgo, valueTier) {
  if (valueTier === "A") return lastCountDaysAgo >= 30;
  if (valueTier === "B") return lastCountDaysAgo >= 90;
  return lastCountDaysAgo >= 180;
}
export function transferQty(sourceUnits, destUnits, destDailySales, transitDays) {
  const destNeed = destDailySales * (transitDays + 7) - destUnits;
  if (destNeed <= 0) return 0;
  const sourceCanGive = Math.floor(sourceUnits * 0.5);
  return Math.min(Math.ceil(destNeed), sourceCanGive);
}
