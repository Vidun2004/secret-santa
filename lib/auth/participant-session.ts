import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  PARTICIPANT_SESSION_COOKIE,
  PARTICIPANT_SESSION_DURATION_SECONDS,
  signParticipantToken,
  verifyParticipantToken,
} from "@/lib/auth/participant-token";
import { getActiveParticipantById } from "@/lib/db/participants";

export type ParticipantSession = {
  participantId: string;
  name: string;
};

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();

  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be at least 32 characters long.");
  }

  return secret;
}

/** Creates and stores the signed participant session cookie. */
export async function createParticipantSession(
  participantId: string,
): Promise<void> {
  const token = await signParticipantToken(participantId, getSessionSecret());
  const cookieStore = await cookies();

  cookieStore.set({
    name: PARTICIPANT_SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: PARTICIPANT_SESSION_DURATION_SECONDS,
  });
}

/**
 * Returns the signed-in participant, or null when the cookie is missing,
 * invalid/tampered, expired, or the participant was deleted/deactivated.
 */
export async function getParticipantSession(): Promise<ParticipantSession | null> {
  // Session checks depend on request cookies and must not be prerendered.
  await connection();

  const token = (await cookies()).get(PARTICIPANT_SESSION_COOKIE)?.value;
  if (!token) return null;

  const verified = await verifyParticipantToken(token, getSessionSecret());
  if (!verified) return null;

  const participant = await getActiveParticipantById(verified.participantId);
  if (!participant) return null;

  return {
    participantId: participant.id,
    name: participant.name,
  };
}

/** Server guard for participant-only pages. */
export async function requireParticipant(): Promise<ParticipantSession> {
  const session = await getParticipantSession();
  if (!session) redirect("/");
  return session;
}

/** Clears the participant session cookie. */
export async function logoutParticipant(): Promise<void> {
  (await cookies()).delete(PARTICIPANT_SESSION_COOKIE);
}
