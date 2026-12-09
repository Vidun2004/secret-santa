import { describe, expect, it } from "vitest";
import {
  dateTimeLocalToIso,
  formatEventDateTime,
  formatTimeRemaining,
  toEventDateTimeLocalValue,
} from "./datetime";

const now = new Date("2026-12-01T00:00:00.000Z").getTime();

describe("formatTimeRemaining", () => {
  it("shows a sub-hour warning", () => {
    expect(formatTimeRemaining("2026-12-01T00:30:00.000Z", now)).toBe(
      "Less than 1 hour left",
    );
  });

  it("counts hours within the last day", () => {
    expect(formatTimeRemaining("2026-12-01T05:00:00.000Z", now)).toBe(
      "5 hours left",
    );
    expect(formatTimeRemaining("2026-12-01T01:00:00.000Z", now)).toBe(
      "1 hour left",
    );
  });

  it("rounds days up so Dec 9 -> Dec 11 reads as two days", () => {
    expect(formatTimeRemaining("2026-12-02T00:00:00.000Z", now)).toBe(
      "1 day left",
    );
    expect(formatTimeRemaining("2026-12-02T01:00:00.000Z", now)).toBe(
      "2 days left",
    );
    expect(formatTimeRemaining("2026-12-04T00:00:00.000Z", now)).toBe(
      "3 days left",
    );
  });

  it("returns null once the deadline has passed", () => {
    expect(formatTimeRemaining("2026-11-30T23:59:00.000Z", now)).toBeNull();
  });

  it("returns null for an invalid date", () => {
    expect(formatTimeRemaining("not-a-date", now)).toBeNull();
  });
});

describe("event timezone helpers", () => {
  const timeZone = "Asia/Colombo";

  it("formats a midnight-Colombo deadline as 12:00 AM", () => {
    expect(
      formatEventDateTime("2026-12-10T18:30:00.000Z", timeZone),
    ).toBe("Dec 11, 2026, 12:00 AM");
  });

  it("converts an ISO timestamp to a datetime-local value", () => {
    expect(
      toEventDateTimeLocalValue("2026-12-10T18:30:00.000Z", timeZone),
    ).toBe("2026-12-11T00:00");
  });

  it("parses a datetime-local value as Colombo wall time", () => {
    expect(dateTimeLocalToIso("2026-12-11T00:00", timeZone)).toBe(
      "2026-12-10T18:30:00.000Z",
    );
  });

  it("returns null for invalid datetime-local input", () => {
    expect(dateTimeLocalToIso("not-a-date", timeZone)).toBeNull();
  });
});
