import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export type HealthCounts = {
  participants: number;
  drawAssignments: number;
  appSettings: number;
};

/**
 * Dev-only database health check: verifies the service role connection and
 * returns the row count of each app table.
 */
export async function getHealthCounts(): Promise<HealthCounts> {
  const supabase = createAdminClient();

  const [participants, drawAssignments, appSettings] = await Promise.all([
    supabase.from("participants").select("*", { count: "exact", head: true }),
    supabase.from("draw_assignments").select("*", { count: "exact", head: true }),
    supabase.from("app_settings").select("*", { count: "exact", head: true }),
  ]);

  const error =
    participants.error ?? drawAssignments.error ?? appSettings.error;

  if (error) {
    throw new Error(error.message);
  }

  return {
    participants: participants.count ?? 0,
    drawAssignments: drawAssignments.count ?? 0,
    appSettings: appSettings.count ?? 0,
  };
}
