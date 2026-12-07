import { randomInt } from "node:crypto";

export type DrawPair = {
  giverId: string;
  receiverId: string;
};

/**
 * A pairing the admin wants to keep. `receiverId` may be omitted to let the
 * server pick a random receiver for that giver.
 */
export type ForcedPair = {
  giverId: string;
  receiverId?: string | null;
};

function shuffle<T>(values: T[]): T[] {
  const result = [...values];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(0, index + 1);
    const current = result[index]!;
    result[index] = result[swapIndex]!;
    result[swapIndex] = current;
  }

  return result;
}

function assertUniqueIds(ids: string[]) {
  if (ids.length < 2) {
    throw new Error("At least two participants are required.");
  }

  if (new Set(ids).size !== ids.length) {
    throw new Error("Participant ids must be unique.");
  }
}

/**
 * Creates one single cycle over every participant:
 * each person gives to exactly one other person and receives from exactly one,
 * nobody gets themselves, and following the chain visits everyone.
 */
export function generateCycle(ids: string[]): DrawPair[] {
  assertUniqueIds(ids);

  const shuffled = shuffle(ids);

  return shuffled.map((giverId, index) => ({
    giverId,
    receiverId: shuffled[(index + 1) % shuffled.length]!,
  }));
}

/**
 * Generates a valid Secret Santa assignment, honouring admin-forced pairs.
 *
 * When no pairs are forced this returns a single cycle (the nicest result).
 * With forced pairs it returns a random derangement that respects every forced
 * edge; the remaining participants are shuffled and retried until nobody is
 * left giving to themselves.
 */
export function generateAssignments(
  ids: string[],
  forcedPairs: ForcedPair[] = [],
): DrawPair[] {
  assertUniqueIds(ids);

  if (forcedPairs.length === 0) {
    return generateCycle(ids);
  }

  const idSet = new Set(ids);
  const usedGivers = new Set<string>();
  const usedReceivers = new Set<string>();
  const assignment = new Map<string, string>();

  for (const pair of forcedPairs) {
    if (!idSet.has(pair.giverId)) {
      throw new Error("A forced pair contains an unknown giver.");
    }

    if (usedGivers.has(pair.giverId)) {
      throw new Error("A participant can only be forced once as a giver.");
    }

    if (pair.receiverId) {
      if (!idSet.has(pair.receiverId)) {
        throw new Error("A forced pair contains an unknown receiver.");
      }

      if (pair.giverId === pair.receiverId) {
        throw new Error("A participant cannot be paired with themselves.");
      }

      if (usedReceivers.has(pair.receiverId)) {
        throw new Error("A receiver can only be forced once.");
      }

      assignment.set(pair.giverId, pair.receiverId);
      usedGivers.add(pair.giverId);
      usedReceivers.add(pair.receiverId);
    }
  }

  // Forced givers without a receiver get a random one now, so every forced
  // entry becomes a concrete pairing before the rest is generated.
  for (const pair of forcedPairs) {
    if (pair.receiverId || usedGivers.has(pair.giverId)) continue;

    const candidates = ids.filter(
      (id) => id !== pair.giverId && !usedReceivers.has(id),
    );

    if (candidates.length === 0) {
      throw new Error("Could not choose a random receiver for that pair.");
    }

    const receiverId = candidates[randomInt(0, candidates.length)]!;
    assignment.set(pair.giverId, receiverId);
    usedGivers.add(pair.giverId);
    usedReceivers.add(receiverId);
  }

  const remainingGivers = ids.filter((id) => !usedGivers.has(id));
  const remainingReceivers = ids.filter((id) => !usedReceivers.has(id));

  if (remainingGivers.length !== remainingReceivers.length) {
    throw new Error("The forced pairs leave an impossible assignment.");
  }

  const maxAttempts = 2_000;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const shuffledReceivers = shuffle(remainingReceivers);
    let valid = true;

    for (let index = 0; index < remainingGivers.length; index += 1) {
      if (remainingGivers[index] === shuffledReceivers[index]) {
        valid = false;
        break;
      }
    }

    if (!valid) continue;

    remainingGivers.forEach((giverId, index) => {
      assignment.set(giverId, shuffledReceivers[index]!);
    });

    return ids.map((giverId) => {
      const receiverId = assignment.get(giverId);
      if (!receiverId) {
        throw new Error("Could not build the draw.");
      }
      return { giverId, receiverId };
    });
  }

  throw new Error("Could not build a valid draw. Try fewer forced pairs.");
}
