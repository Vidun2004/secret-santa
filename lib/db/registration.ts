import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export type RegistrationStatus = "open" | "drawn" | "unavailable";

/**
 * Whether self-registration is allowed right now.
 * Registration closes as soon as the draw starts.
 */
export async function getRegistrationStatus(): Promise<RegistrationStatus> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("app_settings")
      .select("draw_status")
      .eq("id", 1)
      .single();

    if (error) return "unavailable";
    return data.draw_status === "drawn" ? "drawn" : "open";
  } catch {
    return "unavailable";
  }
}
