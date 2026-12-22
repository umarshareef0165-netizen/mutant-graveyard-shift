import { test } from "node:test";
import assert from "node:assert/strict";
import { pointsEarned, tierFor, redeemValue, pointsExpiringSoon, referralBonus, streakBonus, upgradeProgress, bonusEligible, pointsAfterReturn, familyPoolTotal } from "./loyalty.mjs";
test("earn and tier", () => {
  assert.equal(pointsEarned(50, "member", false), 50);
  assert.equal(pointsEarned(50, "gold", false), 150);
  assert.equal(tierFor(15000), "gold");
  assert.equal(tierFor(500), "member");
});
test("redeem, expiry, referral, streak", () => {
  assert.equal(redeemValue(1000, "member"), 10);
  assert.equal(redeemValue(100, "member"), 0);
  assert.equal(pointsExpiringSoon(1000, 400), 1000);
  assert.equal(pointsExpiringSoon(1000, 100), 0);
  assert.equal(referralBonus(150, "member"), 500);
  assert.equal(streakBonus(10), 500);
  assert.equal(streakBonus(1), 0);
});
test("progress, eligibility, returns, family", () => {
  assert.equal(upgradeProgress(15000), 100);
  assert.equal(bonusEligible(250, 2, "gold"), true);
  assert.equal(bonusEligible(100, 2, "member"), false);
  assert.equal(pointsAfterReturn(100, 0.5), 50);
  assert.equal(familyPoolTotal([100, 200], 150), 250);
});
