import { describe, expect, it } from "vitest";
import { generateAssignments, generateCycle } from "@/lib/draw/generate";

function ids(count: number) {
  return Array.from({ length: count }, (_, index) => `p${index + 1}`);
}

function assertValid(pairs: { giverId: string; receiverId: string }[], list: string[]) {
  expect(pairs).toHaveLength(list.length);
  expect(new Set(pairs.map((pair) => pair.giverId)).size).toBe(list.length);
  expect(new Set(pairs.map((pair) => pair.receiverId)).size).toBe(list.length);

  for (const pair of pairs) {
    expect(pair.giverId).not.toBe(pair.receiverId);
    expect(list).toContain(pair.giverId);
    expect(list).toContain(pair.receiverId);
  }
}

function countCycles(pairs: { giverId: string; receiverId: string }[]) {
  const next = new Map(pairs.map((pair) => [pair.giverId, pair.receiverId]));
  const visited = new Set<string>();
  let cycles = 0;

  for (const id of next.keys()) {
    if (visited.has(id)) continue;

    cycles += 1;
    let cursor: string | undefined = id;

    while (cursor && !visited.has(cursor)) {
      visited.add(cursor);
      cursor = next.get(cursor);
    }
  }

  return cycles;
}

describe("generateCycle", () => {
  it(
    "creates one valid cycle for every participant count from 2 to 50",
    () => {
      for (let count = 2; count <= 50; count += 1) {
        const list = ids(count);

        for (let run = 0; run < 25; run += 1) {
          const pairs = generateCycle(list);
          assertValid(pairs, list);
          expect(countCycles(pairs)).toBe(1);
        }
      }
    },
    20_000,
  );

  it("rejects lists with fewer than two people or duplicate ids", () => {
    expect(() => generateCycle(["a"])).toThrow();
    expect(() => generateCycle(["a", "a"])).toThrow();
  });
});

describe("generateAssignments", () => {
  it("keeps forced pairs and fills the rest with valid receivers", () => {
    const list = ids(10);
    const forced = [
      { giverId: "p1", receiverId: "p5" },
      { giverId: "p2", receiverId: "p3" },
    ];

    for (let run = 0; run < 50; run += 1) {
      const pairs = generateAssignments(list, forced);
      assertValid(pairs, list);

      const map = new Map(pairs.map((pair) => [pair.giverId, pair.receiverId]));
      expect(map.get("p1")).toBe("p5");
      expect(map.get("p2")).toBe("p3");
    }
  });

  it("chooses a random receiver for a forced giver without one", () => {
    const list = ids(8);
    const pairs = generateAssignments(list, [{ giverId: "p1" }]);
    assertValid(pairs, list);

    const map = new Map(pairs.map((pair) => [pair.giverId, pair.receiverId]));
    expect(map.get("p1")).toBeTruthy();
    expect(map.get("p1")).not.toBe("p1");
  });

  it("avoids impossible forced setups", () => {
    expect(() =>
      generateAssignments(
        ["a", "b", "c"],
        [
          { giverId: "a", receiverId: "b" },
          { giverId: "b", receiverId: "b" },
        ],
      ),
    ).toThrow();

    expect(() =>
      generateAssignments(
        ["a", "b", "c"],
        [
          { giverId: "a", receiverId: "b" },
          { giverId: "c", receiverId: "b" },
        ],
      ),
    ).toThrow();
  });

  it("handles two participants with and without a forced pair", () => {
    const list = ["a", "b"];
    assertValid(generateAssignments(list), list);
    expect(generateAssignments(list, [{ giverId: "a", receiverId: "b" }])).toEqual(
      [{ giverId: "a", receiverId: "b" }, { giverId: "b", receiverId: "a" }].sort(
        (left, right) => list.indexOf(left.giverId) - list.indexOf(right.giverId),
      ),
    );
  });
});
