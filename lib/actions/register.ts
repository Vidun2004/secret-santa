"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  GIFT_BUDGET_LKR,
  generateAccessCode,
} from "@/lib/onboarding/access-code";

export type RegisterState = {
  error?: string;
  success?: {
    name: string;
    code: string;
  };
};

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be 80 characters or fewer."),
});

const MAX_CODE_ATTEMPTS = 25;

function isClosedByDeadline(registrationClosesAt: string | null): boolean {
  if (!registrationClosesAt) return false;
  const closesAt = new Date(registrationClosesAt);
  if (Number.isNaN(closesAt.getTime())) return false;
  return closesAt.getTime() <= Date.now();
}

function formatDeadline(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "the closing time";
  return date.toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export async function registerParticipant(
  _previousState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const parsed = registerSchema.safeParse({ name: formData.get("name") });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please enter a valid name.",
    };
  }

  if (formData.get("consent") !== "on") {
    return {
      error: `You must agree to the LKR ${GIFT_BUDGET_LKR.toLocaleString()} gift budget to register.`,
    };
  }

  const supabase = createAdminClient();

  const { data: settings, error: settingsError } = await supabase
    .from("app_settings")
    .select("draw_status, registration_closes_at")
    .eq("id", 1)
    .single();

  let drawStatus = settings?.draw_status;
  let registrationClosesAt = settings?.registration_closes_at ?? null;

  if (settingsError) {
    // Backward-compatible fallback if migration 0005 hasn't been run yet.
    const fallback = await supabase
      .from("app_settings")
      .select("draw_status")
      .eq("id", 1)
      .single();
    if (fallback.error) {
      return { error: "Registration is unavailable right now. Please try again." };
    }
    drawStatus = fallback.data.draw_status;
    registrationClosesAt = null;
  }

  if (drawStatus === "drawn") {
    return {
      error: "Registration is closed because the draw has already started.",
    };
  }

  if (isClosedByDeadline(registrationClosesAt)) {
    return {
      error: `Registration closed on ${formatDeadline(registrationClosesAt!)}.`,
    };
  }

  const name = parsed.data.name;

  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
    const code = generateAccessCode();

    const { error } = await supabase.from("participants").insert({
      name,
      access_code: code,
      budget_consent: true,
      consent_amount_lkr: GIFT_BUDGET_LKR,
      consented_at: new Date().toISOString(),
    });

    if (!error) {
      return { success: { name, code } };
    }

    if (error.code === "23505") {
      if (error.message.includes("access_code")) {
        continue; // Code collision: try another one.
      }
      if (error.message.includes("name")) {
        return {
          error:
            "That name is already registered. Use a different name or ask the admin.",
        };
      }
    }

    // Never log the code or full error details.
    console.error("registerParticipant failed with code", error.code);
    return { error: "Could not register right now. Please try again." };
  }

  return { error: "Could not allocate an access code. Please try again." };
}
