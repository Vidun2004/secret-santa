import "server-only";

import { cache } from "react";
import { connection } from "next/server";
import { eventTitle as defaultEventTitle } from "@/lib/config";
import { createAdminClient } from "@/lib/supabase/admin";

type EventSettings = {
  eventTitle: string;
  registrationClosesAt: string | null;
};

const defaultSettings: EventSettings = {
  eventTitle: defaultEventTitle,
  registrationClosesAt: null,
};

async function readSettings(): Promise<EventSettings> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("app_settings")
      .select("event_title, registration_closes_at")
      .eq("id", 1)
      .single();

    if (error) {
      // Backward-compatible fallback if migration 0005 hasn't been run yet.
      const fallback = await supabase
        .from("app_settings")
        .select("event_title")
        .eq("id", 1)
        .single();
      if (fallback.error || !fallback.data?.event_title) return defaultSettings;
      return { eventTitle: fallback.data.event_title, registrationClosesAt: null };
    }

    return {
      eventTitle: data?.event_title || defaultEventTitle,
      registrationClosesAt: data?.registration_closes_at ?? null,
    };
  } catch {
    return defaultSettings;
  }
}

/**
 * Event settings come from `app_settings` so the admin can change them.
 * Deduped per request and falls back to defaults if the DB is unavailable.
 */
export const getEventSettings = cache(async (): Promise<EventSettings> => {
  await connection();
  return readSettings();
});

export const getEventTitle = cache(async (): Promise<string> => {
  const settings = await getEventSettings();
  return settings.eventTitle;
});

export async function getStoredEventSettings(): Promise<EventSettings> {
  return readSettings();
}

export async function getStoredEventTitle(): Promise<string> {
  const settings = await getStoredEventSettings();
  return settings.eventTitle;
}
