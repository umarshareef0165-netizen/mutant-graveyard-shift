import { test } from "node:test";
import assert from "node:assert/strict";
import { discountRate, totalWithTax, isReturnable, shippingFee, couponDiscount, bulkUnitPrice, priceMatchRefund, giftWrapFee, loyaltyPrice, clearancePrice, minOrderMet } from "./pricing.mjs";
test("discount tiers", () => {
  assert.equal(discountRate(250, true), 0.20);
  assert.equal(discountRate(250, false), 0.15);
  assert.equal(discountRate(150, false), 0.10);
  assert.equal(discountRate(10, false), 0);
});
test("total with tax", () => { assert.equal(totalWithTax(100, false), 97.2); });
test("returnable", () => {
  assert.equal(isReturnable(10, false), true);
  assert.equal(isReturnable(45, false), false);
  assert.equal(isReturnable(10, true), false);
});
test("shipping", () => {
  assert.equal(shippingFee(1, false), 5);
  assert.equal(shippingFee(5, true), 24);
  assert.equal(shippingFee(20, false), 25);
});
test("coupons and bulk", () => {
  assert.equal(couponDiscount(80, "SAVE10"), 8);
  assert.equal(couponDiscount(200, "SAVE20"), 40);
  assert.equal(couponDiscount(30, "SAVE10"), 0);
  assert.equal(bulkUnitPrice(10, 60), 8);
  assert.equal(bulkUnitPrice(10, 5), 10);
});
test("price match, wrap, loyalty, clearance, min order", () => {
  assert.equal(priceMatchRefund(100, 80, 5), 20);
  assert.equal(priceMatchRefund(100, 80, 30), 0);
  assert.equal(giftWrapFee(2, false), 5);
  assert.equal(loyaltyPrice(50, 1000), 45);
  assert.equal(clearancePrice(100, 100, false), 50);
  assert.equal(minOrderMet(40, false, false), true);
  assert.equal(minOrderMet(20, false, false), false);
});
