export type Text = { en: string; ar: string };

export type Photo = {
  src: string;
  alt: string;
  credit: string;
  license: string;
  sourceUrl: string;
};

export type FlightLeg = {
  from: string;
  to: string;
  stops: string[];
  minutes: number;
};

export type Place = {
  slug: string;
  name: Text;
  country: Text;
  flag: string;
  route: Text;
  tagline: Text;
  vibe: { emoji: string; label: Text }[];
  /** Typical January daytime high, rounded. */
  weather: { emoji: string; tempC: number };
  /** How the place usually looks in January. */
  januaryNote: Text;
  priceOmr: number;
  /** `out` is null when part 2 stays in Almaty and the only flight is home. */
  flights: { out: FlightLeg | null; back: FlightLeg };
  flightNote?: Text;
  photos: Photo[];
  stay: { label: Text; photos: Photo[] };
  things: { name: Text; photo: Photo }[];
};
