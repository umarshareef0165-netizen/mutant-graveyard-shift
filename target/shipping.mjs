// Sample target: shipping zones / volumetric weight / delivery estimates.
export function volumetricWeight(lengthCm, widthCm, heightCm) {
  return Math.round(((lengthCm * widthCm * heightCm) / 5000) * 100) / 100;
}
export function billableWeight(actualKg, lengthCm, widthCm, heightCm) {
  const volumetric = volumetricWeight(lengthCm, widthCm, heightCm);
  return Math.max(actualKg, volumetric);
}
export function zoneFee(zone, weightKg) {
  let base = 5;
  if (zone === "international") base = 35;
  else if (zone === "remote") base = 18;
  else if (zone === "regional") base = 9;
  const extraKg = weightKg > 1 ? Math.ceil(weightKg - 1) : 0;
  const perKg = zone === "international" ? 6 : 2;
  return base + extraKg * perKg;
}
export function freeShipping(subtotal, isMember, zone) {
  if (zone === "international") return subtotal >= 200;
  if (isMember) return subtotal >= 35;
  return subtotal >= 75;
}
export function deliveryEstimateDays(zone, express, orderHour) {
  let days = 3;
  if (zone === "international") days = 10;
  else if (zone === "remote") days = 6;
  else if (zone === "regional") days = 4;
  if (express) days = Math.max(1, Math.ceil(days / 2));
  if (orderHour >= 16) days = days + 1;
  return days;
}
export function surcharge(weightKg, longestSideCm, fragile) {
  let fee = 0;
  if (weightKg > 30) fee = fee + 25;
  else if (weightKg > 15) fee = fee + 10;
  if (longestSideCm > 120) fee = fee + 15;
  if (fragile) fee = fee + 4;
  return fee;
}
export function insuranceFee(declaredValue, zone) {
  if (declaredValue <= 100) return 0;
  const rate = zone === "international" ? 0.03 : 0.015;
  const fee = (declaredValue - 100) * rate;
  return Math.max(2, Math.round(fee * 100) / 100);
}
export function codFee(orderTotal, isMember) {
  if (orderTotal <= 0) return 0;
  if (isMember && orderTotal >= 50) return 0;
  return orderTotal > 200 ? 6 : 3;
}
export function returnLabelFee(zone, defective, isMember) {
  if (defective) return 0;
  if (isMember) return zone === "international" ? 12 : 0;
  return zone === "international" ? 20 : 6;
}
export function carbonOffsetFee(weightKg, distanceKm) {
  const kgCo2 = weightKg * distanceKm * 0.0002;
  if (kgCo2 < 1) return 0;
  return Math.round(kgCo2 * 0.5 * 100) / 100;
}
