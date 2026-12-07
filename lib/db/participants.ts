import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export type ParticipantName = {
  id: string;
  name: string;
};

/** Active participants only: names and ids are all the login screen needs. */
export async function getActiveParticipantNames(): Promise<ParticipantName[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("participants")
    .select("id, name")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Could not load participants.");
  }

  return data;
}

/** Used to validate a participant session cookie against the database. */
export async function getActiveParticipantById(
  participantId: string,
): Promise<ParticipantName | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("participants")
    .select("id, name")
    .eq("id", participantId)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error("Could not load the participant.");
  }

  return data;
}
