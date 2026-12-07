import "server-only";

import { cache } from "react";
import { connection } from "next/server";
import { eventTitle as defaultEventTitle } from "@/lib/config";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The event title comes from `app_settings` so the admin can change it.
 * Deduped per request and falls back to the default if the DB is unavailable.
 */
export const getEventTitle = cache(async (): Promise<string> => {
  await connection();

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("app_settings")
      .select("event_title")
      .eq("id", 1)
      .single();

    if (error || !data?.event_title) return defaultEventTitle;
    return data.event_title;
  } catch {
    return defaultEventTitle;
  }
});

export async function getStoredEventTitle(): Promise<string> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("app_settings")
    .select("event_title")
    .eq("id", 1)
    .single();

  if (error || !data?.event_title) return defaultEventTitle;
  return data.event_title;
}
