import { messagesFor } from "@/i18n/messages";
import type { Locale } from "@/i18n/types";
import { formatMoney, type Currency } from "@/lib/money";
import type { Destination } from "./types";

export function factFor(destination: Destination, key: string, currency: Currency = "omr", locale: Locale = "en"): string {
  const copy = messagesFor(locale);
  switch (key) {
    case "snowboarding":
      return destination.skiing.beginner;
    case "variety":
      return `${destination.skiing.pisteLabel}. ${destination.skiing.variety}`;
    case "views":
      return destination.skiing.views;
    case "stay":
      return `${destination.stay.area}. ${destination.stay.timeToLifts}.`;
    case "cost":
      return copy.costFact(formatMoney(destination.prices.total, currency));
    case "activities":
      return destination.activities
        .slice(0, 3)
        .map((item) => item.name)
        .join(", ");
    case "food":
      return copy.foodFact(destination.food.scene, destination.food.nightlife);
    case "motorbike":
      return destination.motorbike.caveat;
    case "travel":
      return `${destination.travel.flightSummary}. ${destination.travel.airportToStay}. ${destination.practical.cards}`;
    case "gut":
      return destination.bestFor;
    default:
      return destination.tagline;
  }
}
