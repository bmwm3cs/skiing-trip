export type Confidence = "published" | "estimate" | "unconfirmed";

export type MoneyRange = {
  min: number | null;
  max: number | null;
  label: string;
  confidence: Confidence;
  note?: string;
};

export type GalleryImage = {
  src: string;
  alt: string;
  credit: string;
  license: string;
  sourceUrl: string;
};

export type Activity = {
  name: string;
  category: "city" | "mountain" | "wellness" | "adventure" | "food";
  availability: string;
};

export type ResearchScore = {
  label: string;
  score: number;
};

export type Destination = {
  slug: string;
  name: string;
  resort: string;
  country: string;
  flag: string;
  tagline: string;
  summary: string;
  bestFor: string;
  badges: string[];
  aiRanking: number;
  aiSummary: string;
  researchScores: ResearchScore[];
  distanceFromMuscatKm: number;
  travel: {
    flightSummary: string;
    flightDetail: string;
    flightHours: number;
    routes: string[];
    airportToStay: string;
    airportToStayMinutes: number;
    dailyToLifts: string;
    dailyToLiftsMinutes: number;
    transferSummary: string;
  };
  practical: {
    visa: string;
    currency: string;
    cards: string;
    cardsWork: "yes" | "limited" | "no";
    language: string;
    januaryWeather: string;
    daylight: string;
    timezone: string;
    connectivity: string;
  };
  skiing: {
    pisteKm: number;
    pisteLabel: string;
    elevation: string;
    lifts: string;
    beginner: string;
    beginnerScore: number;
    variety: string;
    varietyScore: number;
    snow: string;
    snowScore: number;
    nightSkiing: boolean;
    nightSkiingDetail: string;
    terrainNotes: string;
    views: string;
  };
  prices: {
    lift1: MoneyRange;
    lift4: MoneyRange;
    lift6: MoneyRange;
    rentalPerDay: MoneyRange;
    accommodation7: MoneyRange;
    foodTransport: MoneyRange;
    total: MoneyRange;
    totalMid: number;
    assumptions: string;
  };
  stay: {
    area: string;
    type: string;
    distanceToLifts: string;
    timeToLifts: string;
    easeOfAccess: number;
    description: string;
  };
  motorbike: {
    ease: number;
    operators: string[];
    caveat: string;
  };
  activities: Activity[];
  activityScore: number;
  food: {
    scene: string;
    sceneScore: number;
    dishes: string[];
    priceLevel: string;
    nightlife: string;
    nightlifeScore: number;
  };
  cityLife: string;
  cityLifeScore: number;
  pros: string[];
  cons: string[];
  watchOuts: string[];
};
