import { describe, expect, it } from "vitest";
import { tally, tieReason } from "./tally";
import type { Choice, VoteDTO } from "./trip-types";

const places = [
  { slug: "a", priceOmr: 300 },
  { slug: "b", priceOmr: 250 },
  { slug: "c", priceOmr: 200 },
];

function votes(rows: [string, string, Choice][]): VoteDTO[] {
  return rows.map(([memberId, slug, choice]) => ({ memberId, slug, choice }));
}

describe("tally", () => {
  it("ranks by points: love 2, could work 1, not for me 0", () => {
    const ranked = tally(
      votes([
        ["x", "a", "love"],
        ["y", "a", "love"],
        ["x", "b", "okay"],
        ["y", "b", "no"],
        ["x", "c", "no"],
        ["y", "c", "no"],
      ]),
      places,
    );
    expect(ranked.map((row) => [row.slug, row.points])).toEqual([
      ["a", 4],
      ["b", 1],
      ["c", 0],
    ]);
    expect(ranked[0].love).toEqual(["x", "y"]);
  });

  it("breaks a points tie with fewer no votes", () => {
    const ranked = tally(
      votes([
        ["x", "a", "love"],
        ["y", "a", "no"],
        ["x", "b", "okay"],
        ["y", "b", "okay"],
      ]),
      places,
    );
    expect(ranked[0].slug).toBe("b");
    expect(tieReason(ranked[0], ranked[1])).toBe("fewerNo");
  });

  it("falls back to the cheaper flights", () => {
    const ranked = tally(votes([["x", "a", "okay"], ["x", "b", "okay"], ["x", "c", "okay"]]), places);
    expect(ranked.map((row) => row.slug)).toEqual(["c", "b", "a"]);
    expect(tieReason(ranked[0], ranked[1])).toBe("cheaper");
  });
});
