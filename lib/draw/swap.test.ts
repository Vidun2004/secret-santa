import { describe, expect, it } from "vitest";
import { getSwappableAssignments, type SwapAssignment } from "@/lib/draw/swap";

function assignment(
  giverId: string,
  receiverId: string,
  revealedAt: string | null = null,
): SwapAssignment {
  return { giverId, receiverId, revealedAt };
}

describe("getSwappableAssignments", () => {
  it("returns other unrevealed assignments for a four-person cycle", () => {
    const assignments = [
      assignment("a", "b"),
      assignment("b", "c"),
      assignment("c", "d"),
      assignment("d", "a"),
    ];

    const options = getSwappableAssignments(assignments[0]!, assignments);

    expect(options.map((option) => option.giverId)).toEqual(["c"]);
  });

  it("still offers unrevealed partners after the target has revealed", () => {
    const assignments = [
      assignment("a", "b", "2026-12-11T09:00:00.000Z"),
      assignment("b", "c"),
      assignment("c", "d"),
      assignment("d", "a"),
    ];

    const options = getSwappableAssignments(assignments[0]!, assignments);

    expect(options.map((option) => option.giverId)).toEqual(["c"]);
  });

  it("skips a partner who has already revealed", () => {
    const assignments = [
      assignment("a", "b"),
      assignment("b", "c"),
      assignment("c", "d", "2026-12-11T09:00:00.000Z"),
      assignment("d", "a"),
    ];

    expect(getSwappableAssignments(assignments[0]!, assignments)).toEqual([]);
  });

  it("skips swaps that would make someone give to themselves", () => {
    const assignments = [
      assignment("a", "b"),
      assignment("b", "c"),
      assignment("c", "a"),
    ];

    // A <-> B leaves B giving to B; A <-> C leaves A giving to A.
    expect(getSwappableAssignments(assignments[0]!, assignments)).toEqual([]);
  });

  it("works for a two-person draw without offering a self-pair", () => {
    const assignments = [assignment("a", "b"), assignment("b", "a")];

    expect(getSwappableAssignments(assignments[0]!, assignments)).toEqual([]);
    expect(getSwappableAssignments(assignments[1]!, assignments)).toEqual([]);
  });

  it("does not offer the target's own assignment again", () => {
    const assignments = [
      assignment("a", "b"),
      assignment("b", "c"),
      assignment("c", "d"),
      assignment("d", "a"),
    ];

    const options = getSwappableAssignments(assignments[0]!, assignments);

    expect(options.some((option) => option.giverId === "a")).toBe(false);
    expect(options.some((option) => option.receiverId === "b")).toBe(false);
  });
});
