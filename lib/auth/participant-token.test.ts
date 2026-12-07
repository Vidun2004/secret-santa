import { describe, expect, it } from "vitest";
import {
  signParticipantToken,
  verifyParticipantToken,
} from "./participant-token";

const secret = "test-session-secret-that-is-at-least-32-characters-long";
const participantId = "a4166d8b-9af5-4693-85a2-2e6566e62572";

describe("participant session token", () => {
  it("signs and verifies a session", async () => {
    const token = await signParticipantToken(participantId, secret);

    await expect(verifyParticipantToken(token, secret)).resolves.toEqual({
      participantId,
    });
  });

  it("rejects a tampered token", async () => {
    const token = await signParticipantToken(participantId, secret);
    // Change the first signature byte. Changing the very last base64 character
    // can occasionally decode to the same bytes because of unused trailing bits.
    const signatureStart = token.lastIndexOf(".") + 1;
    const original = token[signatureStart] ?? "a";
    const tampered = `${token.slice(0, signatureStart)}${
      original === "a" ? "b" : "a"
    }${token.slice(signatureStart + 1)}`;

    await expect(verifyParticipantToken(tampered, secret)).resolves.toBeNull();
  });

  it("rejects a token signed with a different secret", async () => {
    const token = await signParticipantToken(participantId, secret);

    await expect(
      verifyParticipantToken(`${secret}-other-secret-value`, secret),
    ).resolves.toBeNull();
    await expect(
      verifyParticipantToken(token, `${secret}-other-secret-value`),
    ).resolves.toBeNull();
  });

  it("rejects an expired token", async () => {
    const token = await signParticipantToken(participantId, secret, "-1s");

    await expect(verifyParticipantToken(token, secret)).resolves.toBeNull();
  });

  it("rejects malformed input", async () => {
    await expect(
      verifyParticipantToken("not-a-jwt", secret),
    ).resolves.toBeNull();
  });
});
