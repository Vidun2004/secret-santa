import { describe, expect, it } from "vitest";
import {
  ACCESS_CODE_LENGTH,
  generateAccessCode,
  normalizeAccessCode,
} from "./access-code";

describe("generateAccessCode", () => {
  it("always returns exactly four digits", () => {
    for (let index = 0; index < 500; index += 1) {
      expect(generateAccessCode()).toMatch(/^\d{4}$/);
    }
  });

  it("keeps leading zeros", () => {
    for (let index = 0; index < 200; index += 1) {
      const code = generateAccessCode();
      expect(code).toHaveLength(ACCESS_CODE_LENGTH);
    }
  });
});

describe("normalizeAccessCode", () => {
  it("strips spaces and punctuation", () => {
    expect(normalizeAccessCode(" 04 21 ")).toBe("0421");
    expect(normalizeAccessCode("0-4-2-1")).toBe("0421");
  });

  it("truncates to four digits", () => {
    expect(normalizeAccessCode("123456")).toBe("1234");
  });

  it("returns an empty string when there are no digits", () => {
    expect(normalizeAccessCode("abcd")).toBe("");
  });
});
