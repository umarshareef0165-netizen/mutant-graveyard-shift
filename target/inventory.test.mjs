import { test } from "node:test";
import assert from "node:assert/strict";
import { stockStatus, reorderQuantity, allocationFor, expiryMarkdown, warehouseUtilization, canAcceptShipment, shrinkageRate, pickPriority, cycleCountDue, transferQty } from "./inventory.mjs";
test("stock and reorder", () => {
  assert.equal(stockStatus(0, 10), "out");
  assert.equal(stockStatus(5, 10), "low");
  assert.equal(stockStatus(20, 10), "ok");
  assert.equal(reorderQuantity(10, 5, 4, 2), 20);
  assert.equal(reorderQuantity(100, 5, 4, 2), 0);
});
test("allocation and markdown", () => {
  assert.equal(allocationFor(50, 30, 9), 30);
  assert.equal(allocationFor(50, 100, 1), 40);
  assert.equal(expiryMarkdown(100, 1), 40);
  assert.equal(expiryMarkdown(100, 20), 100);
});
test("warehouse and shrinkage", () => {
  assert.equal(warehouseUtilization(50, 200), 25);
  assert.equal(canAcceptShipment(10, 80, 100, 5), true);
  assert.equal(canAcceptShipment(20, 80, 100, 5), false);
  assert.equal(shrinkageRate(200, 190), 5);
});
test("pick, cycle, transfer", () => {
  assert.ok(pickPriority(3, 5, 25) > pickPriority(60, 500, 1));
  assert.equal(cycleCountDue(40, "A"), true);
  assert.equal(cycleCountDue(40, "C"), false);
  assert.ok(transferQty(100, 0, 5, 2) > 0);
  assert.equal(transferQty(100, 500, 5, 2), 0);
});
