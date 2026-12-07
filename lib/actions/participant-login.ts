"use server";

import { timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createParticipantSession } from "@/lib/auth/participant-session";
import {
  ACCESS_CODE_LENGTH,
  normalizeAccessCode,
} from "@/lib/onboarding/access-code";
import { createAdminClient } from "@/lib/supabase/admin";

export type ParticipantLoginState = {
  error?: string;
};

const GENERIC_ERROR = "Name or code is incorrect.";
const UNAVAILABLE_ERROR = "Sign in is temporarily unavailable. Please try again.";
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

const idSchema = z.uuid("Invalid participant id.");
const participantSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  access_code: z.string().nullable(),
  failed_attempts: z.number().int(),
  locked_until: z.string().nullable(),
  is_active: z.boolean(),
});

function lockedMessage(minutesRemaining: number): string {
  const minutes = Math.max(1, minutesRemaining);
  return `Too many incorrect attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`;
}

function codesMatch(input: string, stored: string | null): boolean {
  if (!stored) return false;

  // timingSafeEqual throws on different buffer lengths, so compare fixed-size
  // buffers and keep the length check as a separate condition.
  const inputBuffer = Buffer.alloc(ACCESS_CODE_LENGTH);
  const storedBuffer = Buffer.alloc(ACCESS_CODE_LENGTH);
  inputBuffer.write(input.slice(0, ACCESS_CODE_LENGTH));
  storedBuffer.write(stored.slice(0, ACCESS_CODE_LENGTH));

  return (
    input.length === ACCESS_CODE_LENGTH &&
    stored.length === ACCESS_CODE_LENGTH &&
    timingSafeEqual(inputBuffer, storedBuffer)
  );
}

export async function loginParticipant(
  _previousState: ParticipantLoginState,
  formData: FormData,
): Promise<ParticipantLoginState> {
  const parsedId = idSchema.safeParse(formData.get("participantId"));
  if (!parsedId.success) return { error: GENERIC_ERROR };

  const rawCode = formData.get("accessCode");
  const code = normalizeAccessCode(typeof rawCode === "string" ? rawCode : "");

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("participants")
    .select(
      "id, name, access_code, failed_attempts, locked_until, is_active",
    )
    .eq("id", parsedId.data)
    .maybeSingle();

  if (error) {
    console.error("loginParticipant lookup failed with code", error.code);
    return { error: UNAVAILABLE_ERROR };
  }

  const parsedParticipant = participantSchema.safeParse(data);
  if (!parsedParticipant.success || !parsedParticipant.data.is_active) {
    return { error: GENERIC_ERROR };
  }

  const participant = parsedParticipant.data;
  const now = Date.now();
  const lockedUntil = participant.locked_until
    ? new Date(participant.locked_until).getTime()
    : null;

  if (lockedUntil && lockedUntil > now) {
    return {
      error: lockedMessage(Math.ceil((lockedUntil - now) / 60_000)),
    };
  }

  // An expired lock starts a fresh count, so one typo does not immediately
  // lock the account again.
  const lockExpired = lockedUntil !== null && lockedUntil <= now;
  const attemptsBefore = lockExpired ? 0 : participant.failed_attempts;

  if (!codesMatch(code, participant.access_code)) {
    const failedAttempts = attemptsBefore + 1;
    const shouldLock = failedAttempts >= MAX_FAILED_ATTEMPTS;

    const { error: updateError } = await supabase
      .from("participants")
      .update({
        failed_attempts: failedAttempts,
        locked_until: shouldLock
          ? new Date(now + LOCKOUT_MINUTES * 60_000).toISOString()
          : null,
      })
      .eq("id", participant.id);

    if (updateError) {
      console.error("loginParticipant attempt update failed with code", updateError.code);
      return { error: UNAVAILABLE_ERROR };
    }

    return {
      error: shouldLock ? lockedMessage(LOCKOUT_MINUTES) : GENERIC_ERROR,
    };
  }

  const { error: resetError } = await supabase
    .from("participants")
    .update({ failed_attempts: 0, locked_until: null })
    .eq("id", participant.id);

  if (resetError) {
    console.error("loginParticipant reset failed with code", resetError.code);
    return { error: UNAVAILABLE_ERROR };
  }

  await createParticipantSession(participant.id);
  redirect("/pick");
}
