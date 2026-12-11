/** The minimum shape needed to work out which pairings can be swapped. */
export type SwapAssignment = {
  giverId: string;
  receiverId: string;
  revealedAt: string | null;
};

/**
 * Other assignments whose receivers can be swapped with `target`'s receiver.
 *
 * A swap exchanges two givers' receivers, so:
 * - the other giver may not have revealed their gift yet,
 * - the target may not end up giving to themselves,
 * - the other giver may not end up giving to themselves.
 *
 * A revealed target is allowed on purpose: an admin may need to correct it with
 * an explicit confirmation, and the person taking the old receiver is still
 * unrevealed, so they never see the change. Generic so the admin UI can keep
 * names/departments and the server action can validate the same rules with
 * minimal rows.
 */
export function getSwappableAssignments<T extends SwapAssignment>(
  target: T,
  assignments: T[],
): T[] {
  return assignments.filter(
    (other) =>
      other.giverId !== target.giverId &&
      other.revealedAt === null &&
      other.receiverId !== target.giverId &&
      other.giverId !== target.receiverId,
  );
}
