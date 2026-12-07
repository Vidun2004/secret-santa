import "server-only";

import { getParticipantPhotoUrl } from "@/lib/storage/participant-photos";
import { createAdminClient } from "@/lib/supabase/admin";

export type PickDetails = {
  name: string;
  department: string | null;
  photoUrl: string | null;
};

export type PickView =
  | { status: "not_drawn" }
  | { status: "ready" }
  | { status: "revealed"; revealedAt: string; pick: PickDetails }
  | { status: "unavailable" };

const SIGNED_URL_SECONDS = 60;

async function loadReceiver(receiverId: string): Promise<PickDetails | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("participants")
    .select("name, department, photo_path")
    .eq("id", receiverId)
    .maybeSingle();

  if (error || !data) return null;

  return {
    name: data.name,
    department: data.department,
    photoUrl: await getParticipantPhotoUrl(data.photo_path, SIGNED_URL_SECONDS),
  };
}

/**
 * What the signed-in participant may see right now.
 *
 * The receiver is only loaded after the assignment has been revealed, so no
 * pairing data can leak into the initial HTML before the spin.
 */
export async function getPickView(participantId: string): Promise<PickView> {
  const supabase = createAdminClient();

  const { data: settings, error: settingsError } = await supabase
    .from("app_settings")
    .select("draw_status")
    .eq("id", 1)
    .single();

  if (settingsError) return { status: "unavailable" };
  if (settings.draw_status !== "drawn") return { status: "not_drawn" };

  const { data: assignment, error: assignmentError } = await supabase
    .from("draw_assignments")
    .select("receiver_id, revealed_at")
    .eq("giver_id", participantId)
    .maybeSingle();

  if (assignmentError) return { status: "unavailable" };
  if (!assignment) return { status: "unavailable" };

  if (!assignment.revealed_at) {
    return { status: "ready" };
  }

  const pick = await loadReceiver(assignment.receiver_id);
  if (!pick) return { status: "unavailable" };

  return {
    status: "revealed",
    revealedAt: assignment.revealed_at,
    pick,
  };
}

export type RevealResult =
  | { pick: PickDetails; revealedAt: string }
  | { error: string };

/**
 * Reveals the signed-in participant's receiver. Idempotent: calling it again
 * returns the same person and a fresh short-lived photo URL.
 */
export async function revealPickForParticipant(
  participantId: string,
): Promise<RevealResult> {
  const supabase = createAdminClient();

  const { data: settings, error: settingsError } = await supabase
    .from("app_settings")
    .select("draw_status")
    .eq("id", 1)
    .single();

  if (settingsError) {
    return { error: "Could not check the draw status. Please try again." };
  }

  if (settings.draw_status !== "drawn") {
    return { error: "The draw has not started yet. Come back soon." };
  }

  const { data: assignment, error: assignmentError } = await supabase
    .from("draw_assignments")
    .select("receiver_id, revealed_at")
    .eq("giver_id", participantId)
    .maybeSingle();

  if (assignmentError) {
    return { error: "Could not load your pick. Please try again." };
  }

  if (!assignment) {
    return {
      error:
        "Your pairing is not ready yet. Please ask the admin to check the draw.",
    };
  }

  let revealedAt = assignment.revealed_at;

  if (!revealedAt) {
    const now = new Date().toISOString();
    const { data: updated, error: updateError } = await supabase
      .from("draw_assignments")
      .update({ revealed_at: now })
      .eq("giver_id", participantId)
      .is("revealed_at", null)
      .select("revealed_at")
      .maybeSingle();

    if (updateError) {
      return { error: "Could not reveal your pick. Please try again." };
    }

    revealedAt = updated?.revealed_at ?? now;
  }

  const pick = await loadReceiver(assignment.receiver_id);
  if (!pick) {
    return { error: "Could not load your person. Please ask the admin." };
  }

  return { pick, revealedAt };
}
