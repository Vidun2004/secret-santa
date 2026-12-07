"use server";

import { revalidatePath } from "next/cache";
import { requireParticipant } from "@/lib/auth/participant-session";
import {
  revealPickForParticipant,
  type PickDetails,
} from "@/lib/db/pick";

export type PickActionState = {
  error?: string;
  pick?: PickDetails;
  revealedAt?: string;
};

export async function revealMyPick(): Promise<PickActionState> {
  const session = await requireParticipant();
  const result = await revealPickForParticipant(session.participantId);

  if ("error" in result) {
    return { error: result.error };
  }

  revalidatePath("/pick");
  revalidatePath("/admin");
  revalidatePath("/admin/draw");
  revalidatePath("/admin/pairings");

  return {
    pick: result.pick,
    revealedAt: result.revealedAt,
  };
}
