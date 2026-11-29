import { describe, expect, it } from "vitest";
import { destinations } from "./destinations";
import { localizePlace } from "./localize";
import { placesAr } from "./places-ar";

describe("Arabic places", () => {
  it("covers every destination with the same number of lists", () => {
    for (const place of destinations) {
      const copy = placesAr[place.slug];
      expect(copy, place.slug).toBeTruthy();
      expect(copy.badges).toHaveLength(place.badges.length);
      expect(copy.activities).toHaveLength(place.activities.length);
      expect(copy.pros).toHaveLength(place.pros.length);
      expect(copy.cons).toHaveLength(place.cons.length);
      expect(copy.watchOuts).toHaveLength(place.watchOuts.length);
      expect(copy.travel.routes).toHaveLength(place.travel.routes.length);
      expect(copy.motorbike.operators).toHaveLength(place.motorbike.operators.length);
      expect(copy.food.dishes).toHaveLength(place.food.dishes.length);

      const arabic = localizePlace(place, "ar");
      expect(arabic.summary).not.toBe(place.summary);
      expect(arabic.country).not.toBe(place.country);
      expect(localizePlace(place, "en")).toBe(place);
    }
  });
});
