import { test } from "node:test";
import assert from "node:assert/strict";
import { volumetricWeight, billableWeight, zoneFee, freeShipping, deliveryEstimateDays, surcharge, insuranceFee, codFee, returnLabelFee, carbonOffsetFee } from "./shipping.mjs";
test("weights and zone fees", () => {
  assert.equal(volumetricWeight(50, 40, 30), 12);
  assert.equal(billableWeight(2, 50, 40, 30), 12);
  assert.equal(zoneFee("local", 1), 5);
  assert.ok(zoneFee("international", 5) > zoneFee("regional", 5));
});
test("free shipping and estimates", () => {
  assert.equal(freeShipping(80, false, "local"), true);
  assert.equal(freeShipping(40, false, "local"), false);
  assert.ok(deliveryEstimateDays("international", false, 10) > deliveryEstimateDays("local", true, 10));
});
test("surcharges and fees", () => {
  assert.ok(surcharge(40, 150, true) > surcharge(5, 50, false));
  assert.equal(insuranceFee(50, "local"), 0);
  assert.ok(insuranceFee(500, "local") > 0);
  assert.equal(codFee(100, true), 0);
  assert.equal(returnLabelFee("local", true, false), 0);
  assert.equal(carbonOffsetFee(1, 100), 0);
});
