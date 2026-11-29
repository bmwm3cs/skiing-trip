import type { Locale } from "@/i18n/types";
import type { Destination, MoneyRange } from "./types";
import { assumptionsAr, placesAr, scoreLabelsAr, type PlaceCopy } from "./places-ar";

const fixedLabels: Record<string, string> = {
  "Not confirmed": "غير مؤكد",
  "Check the date": "راجع التاريخ",
};

export function localizePlace(place: Destination, locale: Locale): Destination {
  if (locale === "en") return place;
  const copy = placesAr[place.slug];
  if (!copy) return place;
  return applyCopy(place, copy);
}

export function localizePlaces(places: Destination[], locale: Locale): Destination[] {
  if (locale === "en") return places;
  return places.map((place) => localizePlace(place, locale));
}

function applyCopy(place: Destination, copy: PlaceCopy): Destination {
  return {
    ...place,
    name: copy.name,
    resort: copy.resort,
    country: copy.country,
    tagline: copy.tagline,
    summary: copy.summary,
    bestFor: copy.bestFor,
    badges: copy.badges,
    aiSummary: copy.aiSummary,
    researchScores: place.researchScores.map((score) => ({
      ...score,
      label: scoreLabelsAr[score.label] ?? score.label,
    })),
    travel: { ...place.travel, ...copy.travel },
    practical: { ...place.practical, ...copy.practical },
    skiing: { ...place.skiing, ...copy.skiing },
    prices: {
      ...place.prices,
      assumptions: assumptionsAr,
      lift1: note(place.prices.lift1, copy.priceNotes.lift1),
      lift4: note(place.prices.lift4, copy.priceNotes.lift4),
      lift6: note(place.prices.lift6, copy.priceNotes.lift6),
      rentalPerDay: note(place.prices.rentalPerDay, copy.priceNotes.rentalPerDay),
      accommodation7: note(place.prices.accommodation7, copy.priceNotes.accommodation7),
      foodTransport: note(place.prices.foodTransport, copy.priceNotes.foodTransport),
    },
    stay: { ...place.stay, ...copy.stay },
    motorbike: { ...place.motorbike, operators: copy.motorbike.operators, caveat: copy.motorbike.caveat },
    activities: place.activities.map((activity, index) => ({
      ...activity,
      name: copy.activities[index]?.name ?? activity.name,
      availability: copy.activities[index]?.availability ?? activity.availability,
    })),
    food: { ...place.food, ...copy.food },
    cityLife: copy.cityLife,
    pros: copy.pros,
    cons: copy.cons,
    watchOuts: copy.watchOuts,
  };
}

function note(range: MoneyRange, next: string | undefined): MoneyRange {
  return {
    ...range,
    label: fixedLabels[range.label] ?? range.label,
    note: next ?? range.note,
  };
}
