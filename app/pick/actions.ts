"use server";

import { redirect } from "next/navigation";
import { logoutParticipant } from "@/lib/auth/participant-session";

export async function logoutParticipantAction() {
  await logoutParticipant();
  redirect("/");
}
