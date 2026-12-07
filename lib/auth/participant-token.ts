import { jwtVerify, SignJWT } from "jose";

export const PARTICIPANT_SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;
export const PARTICIPANT_SESSION_COOKIE = "participant_session";

const ISSUER = "secret-santa";
const AUDIENCE = "participant-session";

export type ParticipantSessionToken = {
  participantId: string;
};

function secretKey(secret: string): Uint8Array {
  return new TextEncoder().encode(secret);
}

/**
 * Signs a participant session token.
 *
 * The token only contains the participant id (as `sub`) plus standard claims.
 * The access code is never part of the token.
 */
export async function signParticipantToken(
  participantId: string,
  secret: string,
  expiresIn = `${PARTICIPANT_SESSION_DURATION_SECONDS}s`,
): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(participantId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secretKey(secret));
}

/** Verifies a participant session token, returning null for anything invalid. */
export async function verifyParticipantToken(
  token: string,
  secret: string,
): Promise<ParticipantSessionToken | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(secret), {
      issuer: ISSUER,
      audience: AUDIENCE,
      algorithms: ["HS256"],
    });

    if (typeof payload.sub !== "string" || payload.sub.length === 0) {
      return null;
    }

    return { participantId: payload.sub };
  } catch {
    return null;
  }
}
