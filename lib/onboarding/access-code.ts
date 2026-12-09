import { randomInt } from "node:crypto";

export const ACCESS_CODE_LENGTH = 4;
export const GIFT_BUDGET_LKR = 2000;

/** Generates a random 4-digit numeric code, keeping leading zeros. */
export function generateAccessCode(): string {
  return randomInt(0, 10 ** ACCESS_CODE_LENGTH)
    .toString()
    .padStart(ACCESS_CODE_LENGTH, "0");
}

/** Normalizes user input before validation (" 04 21 " -> "0421"). */
export function normalizeAccessCode(value: string): string {
  return value.replace(/\D/g, "").slice(0, ACCESS_CODE_LENGTH);
}
