import { eventTimeZone } from "@/lib/config";

/**
 * Format an ISO timestamp for the event's timezone (Asia/Colombo by default).
 * Pinning the timezone keeps the deadline identical on Vercel, local previews
 * and every visitor's machine.
 */
export function formatEventDateTime(
  value: string,
  timeZone = eventTimeZone,
): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(date);
}

/** Human-friendly time left until a deadline, or null once it has passed. */
export function formatTimeRemaining(
  value: string,
  now = Date.now(),
): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const remainingMs = date.getTime() - now;
  if (remainingMs <= 0) return null;

  const hours = Math.floor(remainingMs / 3_600_000);
  if (hours < 1) return "Less than 1 hour left";
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} left`;

  // Round up so Dec 9 -> Dec 11 reads "2 days left", not "1 day left".
  const days = Math.ceil(remainingMs / 86_400_000);
  return `${days} ${days === 1 ? "day" : "days"} left`;
}

/** Convert an ISO timestamp to a `datetime-local` value in the event timezone. */
export function toEventDateTimeLocalValue(
  value: string,
  timeZone = eventTimeZone,
): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/**
 * Parse a `datetime-local` value as wall-clock time in the event timezone and
 * return the matching UTC ISO timestamp. Returns null for invalid input.
 */
export function dateTimeLocalToIso(
  value: string,
  timeZone = eventTimeZone,
): string | null {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) return null;

  const [, year, month, day, hour, minute, second = "00"] = match;
  const utcGuess = Date.UTC(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
  );

  // Two passes handle timezones whose offset changes at the guessed instant.
  let offset = timeZoneOffsetMs(new Date(utcGuess), timeZone);
  let result = new Date(utcGuess - offset);
  const correctedOffset = timeZoneOffsetMs(result, timeZone);
  if (correctedOffset !== offset) {
    offset = correctedOffset;
    result = new Date(utcGuess - offset);
  }

  return result.toISOString();
}

function timeZoneOffsetMs(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);

  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );

  return asUtc - date.getTime();
}
