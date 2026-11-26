export const APP_TIME_ZONE = "Europe/Amsterdam";

const TIME_ZONE_PARTS_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

const DATE_INPUT_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function todayDateInputValue(now: Date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isValidDateInput(value?: string | null): value is string {
  if (!value || !DATE_INPUT_REGEX.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function dateFromInput(value: string) {
  return new Date(`${value}T00:00:00.000Z`);
}

export function todayDateUtc(now: Date = new Date()) {
  return dateFromInput(todayDateInputValue(now));
}

export function timeFromInput(value: string) {
  return new Date(`1970-01-01T${value}:00.000Z`);
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    dateStyle: "medium",
  }).format(date);
}

export function formatTime(time: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    hour: "2-digit",
    minute: "2-digit",
  }).format(time);
}

function zonedPartsAsUtcMs(utcMs: number) {
  const parts = TIME_ZONE_PARTS_FORMATTER.formatToParts(new Date(utcMs));
  const lookup: Record<string, number> = {};
  for (const part of parts) {
    if (part.type !== "literal") {
      lookup[part.type] = Number(part.value);
    }
  }

  const hour = lookup.hour === 24 ? 0 : lookup.hour;
  return Date.UTC(
    lookup.year,
    lookup.month - 1,
    lookup.day,
    hour,
    lookup.minute,
    lookup.second,
  );
}

/**
 * Converts a stored calendar date (UTC midnight) + wall-clock time (1970-01-01 UTC)
 * into the exact UTC Date instant in APP_TIME_ZONE (Europe/Amsterdam), respecting DST.
 */
export function combineSlotDateTime(date: Date, time: Date) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const hours = time.getUTCHours();
  const minutes = time.getUTCMinutes();
  const seconds = time.getUTCSeconds();

  const targetWallUtcMs = Date.UTC(year, month, day, hours, minutes, seconds);
  const firstOffset = zonedPartsAsUtcMs(targetWallUtcMs) - targetWallUtcMs;
  const firstGuess = targetWallUtcMs - firstOffset;
  const secondOffset = zonedPartsAsUtcMs(firstGuess) - firstGuess;

  return new Date(targetWallUtcMs - secondOffset);
}

export function isPastSlot(date: Date, time: Date, nowMs: number = Date.now()) {
  return combineSlotDateTime(date, time).getTime() < nowMs;
}
