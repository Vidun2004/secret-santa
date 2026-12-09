import "server-only";

import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/admin";

export type RegistrationStatus =
  | "open"
  | "drawn"
  | "closed"
  | "unavailable";

export type RegistrationState = {
  status: RegistrationStatus;
  registrationClosesAt: string | null;
};

function isClosedByDeadline(registrationClosesAt: string | null): boolean {
  if (!registrationClosesAt) return false;
  const closesAt = new Date(registrationClosesAt);
  if (Number.isNaN(closesAt.getTime())) return false;
  return closesAt.getTime() <= Date.now();
}

/**
 * Whether self-registration is allowed right now.
 * Registration closes when the draw starts or when the optional deadline passes.
 */
export const getRegistrationState = cache(async (): Promise<RegistrationState> => {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("app_settings")
      .select("draw_status, registration_closes_at")
      .eq("id", 1)
      .single();

    if (error) {
      // Backward-compatible fallback if migration 0005 hasn't been run yet.
      const fallback = await supabase
        .from("app_settings")
        .select("draw_status")
        .eq("id", 1)
        .single();
      if (fallback.error) return { status: "unavailable", registrationClosesAt: null };
      return {
        status: fallback.data.draw_status === "drawn" ? "drawn" : "open",
        registrationClosesAt: null,
      };
    }

    if (data.draw_status === "drawn") {
      return {
        status: "drawn",
        registrationClosesAt: data.registration_closes_at ?? null,
      };
    }

    const registrationClosesAt = data.registration_closes_at ?? null;
    if (isClosedByDeadline(registrationClosesAt)) {
      return { status: "closed", registrationClosesAt };
    }

    return { status: "open", registrationClosesAt };
  } catch {
    return { status: "unavailable", registrationClosesAt: null };
  }
});

export async function getRegistrationStatus(): Promise<RegistrationStatus> {
  const { status } = await getRegistrationState();
  return status;
}
