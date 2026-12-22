import { test } from "node:test";
import assert from "node:assert/strict";
import { refundAmount, restockingFee, warrantyCovered, exchangeAllowed, partialRefund, refundMethod, refundTimelineDays, chargebackRisk, giftReturnValue, repairOrReplace } from "./refunds.mjs";
test("refund amounts", () => {
  assert.equal(refundAmount(100, 10, false, false), 100);
  assert.equal(refundAmount(100, 90, false, false), 0);
  assert.equal(refundAmount(100, 90, true, true), 100);
  assert.equal(restockingFee(100, "electronics", true), 15);
  assert.equal(restockingFee(100, "electronics", false), 0);
});
test("warranty and exchange", () => {
  assert.equal(warrantyCovered(10, 24, false, false), true);
  assert.equal(warrantyCovered(10, 24, true, false), false);
  assert.equal(exchangeAllowed(10, true, 0), true);
  assert.equal(exchangeAllowed(60, true, 0), false);
});
test("partial, method, timeline, risk, gift, repair", () => {
  assert.equal(partialRefund(100, 1, 2, 10), 50);
  assert.equal(partialRefund(100, 2, 2, 10), 110);
  assert.equal(refundMethod(10, true), "original-card");
  assert.equal(refundTimelineDays("original-card", false), 7);
  assert.ok(chargebackRisk(5, 100, 2) > chargebackRisk(0, 2000, 0));
  assert.equal(giftReturnValue(80, false, 10), 64);
  assert.equal(repairOrReplace(80, 100, 0), "replace");
  assert.equal(repairOrReplace(10, 100, 0), "repair");
});
