// Sample target: shift scheduling / overtime / leave rules.
export function shiftHours(startHour, endHour, breakMinutes) {
  let span = endHour - startHour;
  if (span < 0) span = span + 24;
  const net = span - breakMinutes / 60;
  return net > 0 ? Math.round(net * 100) / 100 : 0;
}
export function overtimeHours(hoursWorked, contractHours) {
  const extra = hoursWorked - contractHours;
  return extra > 0 ? extra : 0;
}
export function overtimePay(hoursWorked, contractHours, hourlyRate) {
  const regular = Math.min(hoursWorked, contractHours);
  const extra = overtimeHours(hoursWorked, contractHours);
  const doubleTime = extra > 4 ? extra - 4 : 0;
  const timeAndHalf = extra - doubleTime;
  return regular * hourlyRate + timeAndHalf * hourlyRate * 1.5 + doubleTime * hourlyRate * 2;
}
export function restViolation(gapHours, isNightShift) {
  const required = isNightShift ? 12 : 11;
  return gapHours < required;
}
export function leaveBalance(accruedDays, usedDays, carriedDays, carryCap) {
  const carried = Math.min(carriedDays, carryCap);
  const balance = accruedDays + carried - usedDays;
  return balance > 0 ? balance : 0;
}
export function canBookSlot(booked, capacity, isMember, memberReserve) {
  if (booked >= capacity) return false;
  if (!isMember && booked >= capacity - memberReserve) return false;
  return booked < capacity;
}
export function latePenalty(minutesLate, graceMinutes, hourlyRate) {
  if (minutesLate <= graceMinutes) return 0;
  const billable = minutesLate - graceMinutes;
  return Math.ceil(billable / 15) * (hourlyRate / 4);
}
export function weeklyCapExceeded(hoursThisWeek, shiftLength, cap) {
  return hoursThisWeek + shiftLength > cap;
}
export function weekendBonus(basePay, saturdayHours, sundayHours) {
  return basePay + saturdayHours * 2 + sundayHours * 3;
}
export function noticePeriodDays(tenureYears, isManager) {
  if (isManager) return tenureYears >= 5 ? 90 : 60;
  if (tenureYears >= 10) return 60;
  if (tenureYears >= 3) return 30;
  return 14;
}
