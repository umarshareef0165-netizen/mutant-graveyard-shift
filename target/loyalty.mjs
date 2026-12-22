// Sample target: loyalty points / tiers / referral rules.
export function pointsEarned(spend, tier, isBirthday) {
  let rate = 1;
  if (tier === "gold") rate = 3;
  else if (tier === "silver") rate = 2;
  let points = Math.floor(spend * rate);
  if (isBirthday && spend >= 25) points = points + 100;
  return points;
}
export function tierFor(pointsLifetime) {
  if (pointsLifetime >= 10000) return "gold";
  if (pointsLifetime >= 3000) return "silver";
  if (pointsLifetime >= 1000) return "bronze";
  return "member";
}
export function redeemValue(points, tier) {
  const perPoint = tier === "gold" ? 0.015 : 0.01;
  if (points < 500) return 0;
  return Math.round(points * perPoint * 100) / 100;
}
export function pointsExpiringSoon(points, daysSinceActivity) {
  if (daysSinceActivity >= 365) return points;
  if (daysSinceActivity >= 335) return Math.floor(points * 0.5);
  return 0;
}
export function referralBonus(referredSpend, referrerTier) {
  if (referredSpend < 30) return 0;
  const base = referredSpend >= 100 ? 500 : 250;
  return referrerTier === "gold" ? base * 2 : base;
}
export function streakBonus(consecutiveWeeks) {
  if (consecutiveWeeks >= 12) return 1000;
  if (consecutiveWeeks >= 8) return 500;
  if (consecutiveWeeks >= 4) return 200;
  if (consecutiveWeeks >= 2) return 50;
  return 0;
}
export function upgradeProgress(pointsLifetime) {
  if (pointsLifetime >= 10000) return 100;
  if (pointsLifetime >= 3000) return Math.round(((pointsLifetime - 3000) / 7000) * 100);
  if (pointsLifetime >= 1000) return Math.round(((pointsLifetime - 1000) / 2000) * 100);
  return Math.round((pointsLifetime / 1000) * 100);
}
export function bonusEligible(spendThisMonth, visitsThisMonth, tier) {
  if (tier === "gold") return spendThisMonth >= 200 || visitsThisMonth >= 8;
  return spendThisMonth >= 300 && visitsThisMonth >= 6;
}
export function pointsAfterReturn(pointsEarnedOnOrder, returnedFraction) {
  const clawback = Math.floor(pointsEarnedOnOrder * returnedFraction);
  const remaining = pointsEarnedOnOrder - clawback;
  return remaining > 0 ? remaining : 0;
}
export function familyPoolTotal(memberPoints, capPerMember) {
  let total = 0;
  for (const p of memberPoints) total = total + Math.min(p, capPerMember);
  return total > 50000 ? 50000 : total;
}
