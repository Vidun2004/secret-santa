"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createParticipantSession } from "@/lib/auth/participant-session";
import {
  ACCESS_CODE_LENGTH,
  normalizeAccessCode,
} from "@/lib/onboarding/access-code";
import { getActiveParticipantByCode } from "@/lib/db/participants";

export type ParticipantLoginState = {
  error?: string;
};

const GENERIC_ERROR =
  "That code is incorrect. Check it or ask the admin for help.";
const INVALID_FORMAT_ERROR = "Enter your 4-digit code.";
const UNAVAILABLE_ERROR = "Sign in is temporarily unavailable. Please try again.";

const codeSchema = z
  .string()
  .transform(normalizeAccessCode)
  .refine((value) => value.length === ACCESS_CODE_LENGTH, {
    message: INVALID_FORMAT_ERROR,
  });

export async function loginParticipant(
  _previousState: ParticipantLoginState,
  formData: FormData,
): Promise<ParticipantLoginState> {
  const parsed = codeSchema.safeParse(formData.get("accessCode"));

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? INVALID_FORMAT_ERROR,
    };
  }

  let participant;

  try {
    participant = await getActiveParticipantByCode(parsed.data);
  } catch {
    return { error: UNAVAILABLE_ERROR };
  }

  if (!participant) {
    return { error: GENERIC_ERROR };
  }

  await createParticipantSession(participant.id);
  redirect("/pick");
}
