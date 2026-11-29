export type Criterion = {
  key: string;
  label: string;
  weight: number;
  hint: string;
};

export const criteria: Criterion[] = [
  {
    key: "snowboarding",
    label: "Snowboarding for our level",
    weight: 3,
    hint: "Beginner to intermediate. Four days on snow, not a race week.",
  },
  {
    key: "variety",
    label: "Run variety and terrain",
    weight: 2,
    hint: "Enough different runs to stay interested after the first day.",
  },
  {
    key: "views",
    label: "Views and scenery",
    weight: 2,
    hint: "What you actually look at between turns, including bad-weather days.",
  },
  {
    key: "stay",
    label: "Stay and slope access",
    weight: 2,
    hint: "How easy the mornings are, and whether the place you sleep is worth it.",
  },
  {
    key: "cost",
    label: "Total cost and value",
    weight: 3,
    hint: "The whole week per person, not the lift ticket on its own.",
  },
  {
    key: "activities",
    label: "Activities beyond snowboarding",
    weight: 2,
    hint: "Three days off the board still need somewhere to go.",
  },
  {
    key: "food",
    label: "Food and nightlife",
    weight: 1.5,
    hint: "Dinners, cafes, and whether the evenings have any life.",
  },
  {
    key: "motorbike",
    label: "Motorbike and adventure potential",
    weight: 1.5,
    hint: "January roads are icy everywhere. Score the realistic option, not the brochure.",
  },
  {
    key: "travel",
    label: "Ease of travel from Muscat",
    weight: 1.5,
    hint: "Flights, the transfer, visas, cards, and how fiddly the journey is.",
  },
  {
    key: "gut",
    label: "Gut feeling overall",
    weight: 2,
    hint: "If the spreadsheet tied, would you still want to go here?",
  },
];

export const criterionKeys = criteria.map((item) => item.key);
