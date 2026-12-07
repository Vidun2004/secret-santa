import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export type ParticipantIdentity = {
  id: string;
  name: string;
};

/**
 * Looks up an active participant by their unique access code.
 * Used by the code-only login.
 */
export async function getActiveParticipantByCode(
  accessCode: string,
): Promise<ParticipantIdentity | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("participants")
    .select("id, name")
    .eq("access_code", accessCode)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error("Could not load the participant.");
  }

  return data;
}

/** Used to validate a participant session cookie against the database. */
export async function getActiveParticipantById(
  participantId: string,
): Promise<ParticipantIdentity | null> {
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
