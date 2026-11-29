import type { Locale } from "@/i18n/types";
import { messagesFor } from "@/i18n/messages";

export type ScoreCriterion = {
  key: string;
  weight: number;
  label: string;
};

export type Ballot = {
  memberId: string;
  memberName: string;
  scores: Record<string, Record<string, number>>;
};

export type DestinationCost = {
  slug: string;
  name: string;
  totalMid: number;
};

export type CriterionAverage = {
  key: string;
  label: string;
  average: number;
};

export type DestinationResult = {
  slug: string;
  name: string;
  groupScore: number;
  minPersonal: number;
  maxPersonal: number;
  spread: number;
  borda: number;
  totalMid: number;
  personal: { memberId: string; memberName: string; score: number }[];
  criteriaAverages: CriterionAverage[];
  agreement: { label: string; detail: string };
};

export type ComputedResults = {
  ranked: DestinationResult[];
  winner: DestinationResult | null;
  tieBreak: string | null;
};

export function personalScore(
  scores: Record<string, number | undefined>,
  criteriaList: ScoreCriterion[],
): number | null {
  let weightSum = 0;
  let valueSum = 0;
  for (const criterion of criteriaList) {
    const score = scores[criterion.key];
    if (typeof score !== "number") continue;
    weightSum += criterion.weight;
    valueSum += score * criterion.weight;
  }
  if (weightSum === 0) return null;
  return (valueSum / weightSum / 10) * 100;
}

export function bordaPoints(entries: { slug: string; score: number }[]): Record<string, number> {
  const sorted = [...entries].sort(
    (a, b) => b.score - a.score || a.slug.localeCompare(b.slug),
  );
  const points: Record<string, number> = {};
  const count = sorted.length;
  let index = 0;
  while (index < count) {
    let end = index;
    while (end < count && sorted[end].score === sorted[index].score) end += 1;
    let sum = 0;
    for (let rank = index; rank < end; rank += 1) sum += count - 1 - rank;
    const shared = sum / (end - index);
    for (let rank = index; rank < end; rank += 1) points[sorted[rank].slug] = shared;
    index = end;
  }
  return points;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function stdev(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance =
    values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

export function agreementLabel(scores: number[], locale: Locale = "en"): { label: string; detail: string } {
  const copy = messagesFor(locale).agreement;
  if (scores.length < 2) return copy.one;
  const spread = stdev(scores);
  if (spread < 5) return copy.tight;
  if (spread < 12) return copy.aligned;
  return copy.split;
}

export function computeResults(input: {
  criteria: ScoreCriterion[];
  destinations: DestinationCost[];
  ballots: Ballot[];
  locale?: Locale;
}): ComputedResults {
  const locale = input.locale ?? "en";
  const bordaTotals = Object.fromEntries(input.destinations.map((item) => [item.slug, 0]));

  const personalByDest = Object.fromEntries(
    input.destinations.map((item) => [item.slug, [] as DestinationResult["personal"]]),
  );

  for (const ballot of input.ballots) {
    const scored = input.destinations.map((destination) => {
      const score = personalScore(ballot.scores[destination.slug] ?? {}, input.criteria);
      return { slug: destination.slug, score: score ?? -1 };
    });
    const points = bordaPoints(scored);
    for (const destination of input.destinations) {
      bordaTotals[destination.slug] += points[destination.slug] ?? 0;
      const raw = personalScore(ballot.scores[destination.slug] ?? {}, input.criteria);
      if (raw === null) continue;
      personalByDest[destination.slug].push({
        memberId: ballot.memberId,
        memberName: ballot.memberName,
        score: round1(raw),
      });
    }
  }

  const ranked: DestinationResult[] = input.destinations.map((destination) => {
    const personal = personalByDest[destination.slug];
    const values = personal.map((item) => item.score);
    const groupScore =
      values.length === 0 ? 0 : round1(values.reduce((sum, value) => sum + value, 0) / values.length);
    const criteriaAverages = input.criteria.map((criterion) => {
      const scores = input.ballots
        .map((ballot) => ballot.scores[destination.slug]?.[criterion.key])
        .filter((score): score is number => typeof score === "number");
      const average =
        scores.length === 0
          ? 0
          : round1(scores.reduce((sum, score) => sum + score, 0) / scores.length);
      return { key: criterion.key, label: criterion.label, average };
    });
    return {
      slug: destination.slug,
      name: destination.name,
      groupScore,
      minPersonal: values.length ? Math.min(...values) : 0,
      maxPersonal: values.length ? Math.max(...values) : 0,
      spread: round1(stdev(values)),
      borda: round1(bordaTotals[destination.slug] ?? 0),
      totalMid: destination.totalMid,
      personal,
      criteriaAverages,
      agreement: agreementLabel(values, locale),
    };
  });

  ranked.sort((a, b) => {
    if (b.groupScore !== a.groupScore) return b.groupScore - a.groupScore;
    if (b.minPersonal !== a.minPersonal) return b.minPersonal - a.minPersonal;
    if (b.borda !== a.borda) return b.borda - a.borda;
    if (a.totalMid !== b.totalMid) return a.totalMid - b.totalMid;
    return a.slug.localeCompare(b.slug);
  });

  return {
    ranked,
    winner: ranked[0] ?? null,
    tieBreak: tieBreakNote(ranked, locale),
  };
}

function tieBreakNote(ranked: DestinationResult[], locale: Locale): string | null {
  if (ranked.length < 2) return null;
  const [first, second] = ranked;
  if (Math.abs(first.groupScore - second.groupScore) > 0.05) return null;
  const copy = messagesFor(locale);
  if (first.minPersonal !== second.minPersonal) return copy.tieLowest(first.name, second.name);
  if (first.borda !== second.borda) return copy.tieBorda(first.name, second.name);
  if (first.totalMid !== second.totalMid) return copy.tieCost(first.name, second.name);
  return copy.tieAlpha(first.name, second.name);
}

export function topCriteria(result: DestinationResult, count = 3): CriterionAverage[] {
  return [...result.criteriaAverages].sort((a, b) => b.average - a.average).slice(0, count);
}
