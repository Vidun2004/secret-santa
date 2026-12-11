"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/admin";
import { generateAssignments, type ForcedPair } from "@/lib/draw/generate";
import { getSwappableAssignments } from "@/lib/draw/swap";
import { createAdminClient } from "@/lib/supabase/admin";

export type DrawActionState = {
  error?: string;
  success?: boolean;
};

const forcedPairSchema = z.object({
  giverId: z.uuid("Invalid giver."),
  receiverId: z.uuid("Invalid receiver.").nullable().optional(),
});

const forcedPairsSchema = z.array(forcedPairSchema).max(500);

const changeReceiverSchema = z.object({
  giverId: z.uuid("Invalid giver."),
  receiverId: z.uuid("Invalid receiver."),
  force: z.boolean().optional(),
});

function revalidateDrawScreens() {
  revalidatePath("/admin");
  revalidatePath("/admin/draw");
  revalidatePath("/admin/pairings");
  revalidatePath("/pick");
}

export async function startDraw(
  forcedPairs: unknown = [],
): Promise<DrawActionState> {
  await requireAdmin();

  const parsed = forcedPairsSchema.safeParse(forcedPairs);
  if (!parsed.success) {
    return { error: "That pairing plan is not valid. Remove it and try again." };
  }

  const supabase = createAdminClient();

  const { data: settings, error: settingsError } = await supabase
    .from("app_settings")
    .select("draw_status")
    .eq("id", 1)
    .single();

  if (settingsError) {
    return { error: "Could not read the draw status." };
  }

  if (settings.draw_status === "drawn") {
    return { error: "The draw has already started. Reset it before starting again." };
  }

  const { data: participants, error: participantsError } = await supabase
    .from("participants")
    .select("id")
    .eq("is_active", true);

  if (participantsError) {
    return { error: "Could not load the participants." };
  }

  if (participants.length < 2) {
    return { error: "At least 2 active participants are required." };
  }

  let pairs;

  try {
    pairs = generateAssignments(
      participants.map((participant) => participant.id),
      parsed.data as ForcedPair[],
    );
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Could not build the draw. Check your forced pairs.",
    };
  }

  const { error: drawError } = await supabase.rpc("start_draw", {
    pairs: pairs.map((pair) => ({
      giver_id: pair.giverId,
      receiver_id: pair.receiverId,
    })),
  });

  if (drawError) {
    if (drawError.message.includes("already been started")) {
      return { error: "The draw was already started by another request." };
    }

    return { error: "Could not start the draw. Please try again." };
  }

  revalidateDrawScreens();
  return { success: true };
}

export async function resetDraw(confirmation: string): Promise<DrawActionState> {
  await requireAdmin();

  if (confirmation.trim().toUpperCase() !== "RESET") {
    return { error: "Type RESET to confirm." };
  }

  const supabase = createAdminClient();

  // Supabase enables pg_safeupdate, so an unfiltered DELETE is rejected. Keep
  // an explicit filter that matches every assignment row.
  const { error: deleteError } = await supabase
    .from("draw_assignments")
    .delete()
    .not("giver_id", "is", null);

  if (deleteError) {
    return { error: "Could not reset the draw. Please try again." };
  }

  const { error: settingsError } = await supabase
    .from("app_settings")
    .update({ draw_status: "open", drawn_at: null })
    .eq("id", 1);

  if (settingsError) {
    return { error: "Could not reopen the draw. Please try again." };
  }

  revalidateDrawScreens();
  return { success: true };
}

/**
 * Moves one giver to a different receiver by swapping receivers with another
 * unrevealed assignment. Refuses when either giver has already revealed, since
 * they may have seen their current person. The database function performs the
 * swap in one transaction so the unique receiver constraint is never violated.
 */
export async function changeAssignmentReceiver(
  input: unknown,
): Promise<DrawActionState> {
  await requireAdmin();

  const parsed = changeReceiverSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "That pairing change is not valid." };
  }

  const { giverId, receiverId, force = false } = parsed.data;

  if (giverId === receiverId) {
    return { error: "A participant cannot give to themselves." };
  }

  const supabase = createAdminClient();

  const { data: settings, error: settingsError } = await supabase
    .from("app_settings")
    .select("draw_status")
    .eq("id", 1)
    .single();

  if (settingsError) {
    return { error: "Could not read the draw status." };
  }

  if (settings.draw_status !== "drawn") {
    return { error: "Start the draw before changing pairings." };
  }

  const { data: rows, error: assignmentsError } = await supabase
    .from("draw_assignments")
    .select("giver_id, receiver_id, revealed_at");

  if (assignmentsError) {
    return { error: "Could not load the pairings." };
  }

  const assignments = rows.map((row) => ({
    giverId: row.giver_id,
    receiverId: row.receiver_id,
    revealedAt: row.revealed_at,
  }));

  const target = assignments.find(
    (assignment) => assignment.giverId === giverId,
  );

  if (!target) {
    return { error: "That assignment no longer exists. Refresh the page." };
  }

  if (target.revealedAt && !force) {
    return {
      error:
        "That person has already revealed their gift. Use Force change and confirm to move it anyway.",
    };
  }

  const partner = getSwappableAssignments(target, assignments).find(
    (assignment) => assignment.receiverId === receiverId,
  );

  if (!partner) {
    return {
      error:
        "That change is not available. The pairing may have been revealed or already corrected. Refresh and try again.",
    };
  }

  const rpcName = target.revealedAt
    ? "force_swap_draw_assignments"
    : "swap_draw_assignments";

  const { error: swapError } = await supabase.rpc(rpcName, {
    giver_a: giverId,
    giver_b: partner.giverId,
  });

  if (swapError) {
    if (
      swapError.code === "PGRST202" ||
      swapError.message.includes("Could not find the function")
    ) {
      return {
        error: target.revealedAt
          ? "Forcing a revealed pairing is not enabled in the database yet. Run supabase/migrations/0007_force_swap_revealed_giver.sql in Supabase, then try again."
          : "Pairing changes are not enabled in the database yet. Run supabase/migrations/0006_swap_draw_assignments.sql in Supabase, then try again.",
      };
    }

    if (swapError.message.includes("taking the old receiver")) {
      return {
        error:
          "The person who would take the old receiver has already revealed their gift. Pick someone who is still unrevealed.",
      };
    }

    if (swapError.message.includes("already revealed")) {
      return {
        error:
          "Someone in that pairing has already revealed their gift. Refresh and choose another.",
      };
    }

    if (swapError.message.includes("themselves")) {
      return { error: "That swap would make someone give to themselves." };
    }

    return { error: "Could not change the pairing. Refresh and try again." };
  }

  revalidateDrawScreens();
  return { success: true };
}
