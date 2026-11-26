import assert from "node:assert/strict";
import test from "node:test";
import {
  combineSlotDateTime,
  dateFromInput,
  isPastSlot,
  isValidDateInput,
  timeFromInput,
} from "../lib/time";
import {
  availabilitySlotSchema,
  bookingSchema,
  cancellationTokenSchema,
  sanitizeCallbackUrl,
} from "../lib/validations";
import { checkRateLimit, getClientIpFromHeaders } from "../lib/rate-limit";
import {
  createConfirmationProof,
  verifyConfirmationProof,
} from "../lib/booking-service";

test("combineSlotDateTime respects Europe/Amsterdam CET (UTC+1) and CEST (UTC+2)", () => {
  // Winter: 2026-01-15 09:00 Europe/Amsterdam === 2026-01-15T08:00:00.000Z
  const winter = combineSlotDateTime(
    dateFromInput("2026-01-15"),
    timeFromInput("09:00"),
  );
  assert.equal(winter.toISOString(), "2026-01-15T08:00:00.000Z");

  // Summer: 2026-07-15 09:00 Europe/Amsterdam === 2026-07-15T07:00:00.000Z
  const summer = combineSlotDateTime(
    dateFromInput("2026-07-15"),
    timeFromInput("09:00"),
  );
  assert.equal(summer.toISOString(), "2026-07-15T07:00:00.000Z");
});

test("isPastSlot compares slot in Europe/Amsterdam against current UTC instant", () => {
  const date = dateFromInput("2026-07-15");
  const start = timeFromInput("09:00"); // 07:00 UTC

  // 06:59 UTC -> 08:59 Amsterdam (not past)
  assert.equal(
    isPastSlot(date, start, Date.parse("2026-07-15T06:59:00.000Z")),
    false,
  );
  // 07:01 UTC -> 09:01 Amsterdam (past)
  assert.equal(
    isPastSlot(date, start, Date.parse("2026-07-15T07:01:00.000Z")),
    true,
  );
});

test("isValidDateInput rejects malformed and impossible dates", () => {
  assert.equal(isValidDateInput("2026-02-28"), true);
  assert.equal(isValidDateInput("2026-02-30"), false);
  assert.equal(isValidDateInput("invalid"), false);
  assert.equal(isValidDateInput(undefined), false);
});

test("availabilitySlotSchema rejects invalid clock times like 25:99", () => {
  assert.equal(
    availabilitySlotSchema.safeParse({
      date: "2026-11-30",
      startTime: "09:00",
      endTime: "09:30",
    }).success,
    true,
  );
  assert.equal(
    availabilitySlotSchema.safeParse({
      date: "2026-11-30",
      startTime: "25:99",
      endTime: "26:00",
    }).success,
    false,
  );
});

test("sanitizeCallbackUrl blocks open redirects", () => {
  assert.equal(
    sanitizeCallbackUrl("/doctor/dashboard/appointments"),
    "/doctor/dashboard/appointments",
  );
  assert.equal(sanitizeCallbackUrl("https://evil.com"), "/doctor/dashboard");
  assert.equal(sanitizeCallbackUrl("//evil.com/phish"), "/doctor/dashboard");
  assert.equal(sanitizeCallbackUrl(null), "/doctor/dashboard");
});

test("bookingSchema and cancellationTokenSchema validate expected payloads", () => {
  assert.equal(
    bookingSchema.safeParse({
      doctorId: "doc_1",
      slotId: "slot_1",
      patientName: "Jane Doe",
      patientEmail: "jane@example.com",
      patientPhone: "+31 6 12345678",
      reason: "Annual checkup",
    }).success,
    true,
  );
  assert.equal(cancellationTokenSchema.safeParse("short").success, false);
  assert.equal(
    cancellationTokenSchema.safeParse("a".repeat(48)).success,
    true,
  );
});

test("checkRateLimit enforces limit within window", () => {
  const key = `test-rate-${Date.now()}`;
  assert.equal(checkRateLimit(key, { limit: 2, windowMs: 60_000 }).allowed, true);
  assert.equal(checkRateLimit(key, { limit: 2, windowMs: 60_000 }).allowed, true);
  const blocked = checkRateLimit(key, { limit: 2, windowMs: 60_000 });
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);
});

test("getClientIpFromHeaders extracts first forwarded IP", () => {
  const h = new Headers({ "x-forwarded-for": "203.0.113.5, 10.0.0.1" });
  assert.equal(getClientIpFromHeaders(h), "203.0.113.5");
});

test("confirmation proof verifies matching appointmentId and rejects tampering", () => {
  const proof = createConfirmationProof("appt_123");
  assert.equal(verifyConfirmationProof("appt_123", proof), true);
  assert.equal(verifyConfirmationProof("appt_999", proof), false);
  assert.equal(verifyConfirmationProof("appt_123", "tampered"), false);
  assert.equal(verifyConfirmationProof("appt_123", undefined), false);
});
