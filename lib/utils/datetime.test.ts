import { describe, expect, it } from "vitest";
import { formatTimeRemaining } from "./datetime";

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

  it("counts whole days beyond that", () => {
    expect(formatTimeRemaining("2026-12-02T01:00:00.000Z", now)).toBe(
      "1 day left",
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
