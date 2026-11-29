import { criteria } from "@/data/criteria";
import { destinations } from "@/data/destinations";
import { messagesFor } from "@/i18n/messages";
import type { Locale } from "@/i18n/types";
import type { RatingDTO } from "./trip-types";

export function destinationComplete(ratings: RatingDTO[], slug: string): boolean {
  const keys = new Set(
    ratings.filter((rating) => rating.destinationSlug === slug).map((rating) => rating.criterionKey),
  );
  return criteria.every((item) => keys.has(item.key));
}

export function ratedCount(ratings: RatingDTO[]): number {
  return destinations.filter((destination) => destinationComplete(ratings, destination.slug)).length;
}

export function scoreWord(score: number | null, locale: Locale = "en"): string {
  const words = messagesFor(locale).scores;
  if (score === null) return words.none;
  if (score <= 2) return words.no;
  if (score <= 4) return words.weak;
  if (score <= 6) return words.okay;
  if (score <= 8) return words.strong;
  return words.love;
}
