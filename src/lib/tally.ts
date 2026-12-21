import type { Choice, VoteDTO } from "./trip-types";

export const choicePoints: Record<Choice, number> = { love: 2, okay: 1, no: 0 };

export type Tally = {
  slug: string;
  love: string[];
  okay: string[];
  no: string[];
  points: number;
};

/**
 * Love is 2 points, could-work is 1, not-for-me is 0. Ties go to the place fewer people
 * said no to, then the one more people loved, then the cheaper flights.
 */
export function tally(votes: VoteDTO[], places: { slug: string; priceOmr: number }[]): Tally[] {
  const price = new Map(places.map((place) => [place.slug, place.priceOmr]));
  const rows = places.map((place) => {
    const mine = votes.filter((vote) => vote.slug === place.slug);
    const who = (choice: Choice) => mine.filter((vote) => vote.choice === choice).map((vote) => vote.memberId);
    return {
      slug: place.slug,
      love: who("love"),
      okay: who("okay"),
      no: who("no"),
      points: mine.reduce((sum, vote) => sum + choicePoints[vote.choice], 0),
    };
  });
  return rows.sort(
    (a, b) =>
      b.points - a.points ||
      a.no.length - b.no.length ||
      b.love.length - a.love.length ||
      (price.get(a.slug) ?? 0) - (price.get(b.slug) ?? 0),
  );
}

export type TieReason = "fewerNo" | "moreLove" | "cheaper" | null;

export function tieReason(first: Tally | undefined, second: Tally | undefined): TieReason {
  if (!first || !second || first.points !== second.points) return null;
  if (first.no.length !== second.no.length) return "fewerNo";
  if (first.love.length !== second.love.length) return "moreLove";
  return "cheaper";
}
