import { test } from "node:test";
import assert from "node:assert/strict";
import { shiftHours, overtimePay, restViolation, leaveBalance, canBookSlot, latePenalty, weeklyCapExceeded, weekendBonus, noticePeriodDays } from "./scheduling.mjs";
test("shift and overtime", () => {
  assert.equal(shiftHours(9, 17, 60), 7);
  assert.equal(shiftHours(22, 6, 30), 7.5);
  assert.equal(overtimePay(40, 40, 20), 800);
  assert.ok(overtimePay(48, 40, 20) > 960);
});
test("rest, leave, booking", () => {
  assert.equal(restViolation(8, false), true);
  assert.equal(restViolation(14, true), false);
  assert.equal(leaveBalance(20, 5, 10, 5), 20);
  assert.equal(canBookSlot(9, 10, false, 2), false);
  assert.equal(canBookSlot(5, 10, false, 2), true);
});
test("late, cap, bonus, notice", () => {
  assert.equal(latePenalty(5, 10, 20), 0);
  assert.ok(latePenalty(40, 10, 20) > 0);
  assert.equal(weeklyCapExceeded(44, 8, 48), true);
  assert.equal(weekendBonus(100, 4, 4), 120);
  assert.equal(noticePeriodDays(1, false), 14);
  assert.equal(noticePeriodDays(6, true), 90);
});
