import { describe, expect, it } from "vitest";
import { bordaPoints, computeResults, personalScore, type ScoreCriterion } from "./scoring";

const criteria: ScoreCriterion[] = [
  { key: "snowboarding", label: "Snowboarding", weight: 3 },
  { key: "motorbike", label: "Motorbike", weight: 1.5 },
  { key: "cost", label: "Cost", weight: 3 },
];

function fill(score: number): Record<string, number> {
  return { snowboarding: score, motorbike: score, cost: score };
}

describe("personalScore", () => {
  it("maps a perfect ballot to 100 and a floor ballot to 10", () => {
    expect(personalScore(fill(10), criteria)).toBe(100);
    expect(personalScore(fill(1), criteria)).toBe(10);
  });

  it("lets a heavier criterion pull the score", () => {
    const weighted = personalScore(
      { snowboarding: 10, motorbike: 4, cost: 4 },
      criteria,
    );
    const flat = ((10 + 4 + 4) / 3 / 10) * 100;
    expect(weighted).toBeCloseTo((10 * 3 + 4 * 1.5 + 4 * 3) / 7.5 / 10 * 100);
    expect(weighted).toBeGreaterThan(flat);
  });

  it("ignores criteria that were not scored", () => {
    expect(personalScore({ snowboarding: 10 }, criteria)).toBe(100);
    expect(personalScore({}, criteria)).toBeNull();
  });
});

describe("bordaPoints", () => {
  it("gives 3, 2, 1 and 0 across four places", () => {
    expect(
      bordaPoints([
        { slug: "a", score: 90 },
        { slug: "b", score: 70 },
        { slug: "c", score: 50 },
        { slug: "d", score: 40 },
      ]),
    ).toEqual({ a: 3, b: 2, c: 1, d: 0 });
  });

  it("splits points when two scores match", () => {
    expect(
      bordaPoints([
        { slug: "a", score: 80 },
        { slug: "b", score: 80 },
      ]),
    ).toEqual({ a: 0.5, b: 0.5 });
  });
});

describe("computeResults", () => {
  const destinations = [
    { slug: "a", name: "Alpha", totalMid: 400 },
    { slug: "b", name: "Bravo", totalMid: 900 },
    { slug: "c", name: "Charlie", totalMid: 700 },
  ];

  it("ranks by the group average", () => {
    const results = computeResults({
      criteria,
      destinations,
      ballots: [
        {
          memberId: "1",
          memberName: "Noor",
          scores: { a: fill(10), b: fill(5), c: fill(7) },
        },
      ],
    });
    expect(results.ranked.map((item) => item.slug)).toEqual(["a", "c", "b"]);
    expect(results.winner?.slug).toBe("a");
    expect(results.tieBreak).toBeNull();
  });

  it("breaks an average tie with the higher lowest score", () => {
    const results = computeResults({
      criteria,
      destinations: destinations.slice(0, 2),
      ballots: [
        { memberId: "1", memberName: "Noor", scores: { a: fill(9), b: fill(8) } },
        { memberId: "2", memberName: "Sam", scores: { a: fill(7), b: fill(8) } },
      ],
    });
    const bySlug = Object.fromEntries(results.ranked.map((item) => [item.slug, item]));
    expect(bySlug.a.groupScore).toBe(bySlug.b.groupScore);
    expect(bySlug.b.minPersonal).toBeGreaterThan(bySlug.a.minPersonal);
    expect(results.ranked[0].slug).toBe("b");
    expect(results.tieBreak).toMatch(/lowest personal score/i);
  });

  it("uses Borda when the average and the lowest score still tie", () => {
    const results = computeResults({
      criteria,
      destinations,
      ballots: [
        { memberId: "1", memberName: "Noor", scores: { a: fill(10), b: fill(9), c: fill(8) } },
        { memberId: "2", memberName: "Sam", scores: { a: fill(9), b: fill(8), c: fill(7) } },
        { memberId: "3", memberName: "Rami", scores: { a: fill(5), b: fill(7), c: fill(9) } },
      ],
    });
    const bravo = results.ranked.find((item) => item.slug === "b");
    const charlie = results.ranked.find((item) => item.slug === "c");
    expect(bravo?.minPersonal).toBe(charlie?.minPersonal);
    expect(bravo && charlie && bravo.borda > charlie.borda).toBe(true);
    expect(results.ranked[1].slug).toBe("c");
  });

  it("uses the lower budget when the votes are still tied", () => {
    const results = computeResults({
      criteria,
      destinations: destinations.slice(0, 2),
      ballots: [
        { memberId: "1", memberName: "Noor", scores: { a: fill(9), b: fill(7) } },
        { memberId: "2", memberName: "Sam", scores: { a: fill(7), b: fill(9) } },
      ],
    });
    expect(results.ranked[0].slug).toBe("a");
    expect(results.tieBreak).toMatch(/costs less/i);
  });
});
