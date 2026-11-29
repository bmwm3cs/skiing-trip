import { formatMoney, type Currency } from "@/lib/money";
import type { Destination, MoneyRange } from "./types";

export type CompareGroup = "costs" | "skiing" | "lifestyle" | "logistics";

export type CompareRow = {
  id: string;
  label: string;
  group: CompareGroup;
  better: "high" | "low" | "none";
  text: (destination: Destination) => string;
  money?: (destination: Destination) => MoneyRange;
  sortValue: (destination: Destination) => number | null;
  bar?: boolean;
};

export const compareGroups: { id: CompareGroup | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "costs", label: "Costs" },
  { id: "skiing", label: "Skiing" },
  { id: "lifestyle", label: "Lifestyle" },
  { id: "logistics", label: "Logistics" },
];

export const compareRows: CompareRow[] = [
  {
    id: "total",
    label: "Week per person",
    group: "costs",
    better: "low",
    text: (destination) => destination.prices.total.label,
    money: (destination) => destination.prices.total,
    sortValue: (destination) => destination.prices.totalMid,
    bar: true,
  },
  {
    id: "lift1",
    label: "Lift pass, 1 day",
    group: "costs",
    better: "low",
    text: (destination) => destination.prices.lift1.label,
    money: (destination) => destination.prices.lift1,
    sortValue: (destination) => destination.prices.lift1.min,
  },
  {
    id: "rental",
    label: "Board rental / day",
    group: "costs",
    better: "low",
    text: (destination) => destination.prices.rentalPerDay.label,
    money: (destination) => destination.prices.rentalPerDay,
    sortValue: (destination) => destination.prices.rentalPerDay.min,
  },
  {
    id: "stay",
    label: "7 nights, per person",
    group: "costs",
    better: "low",
    text: (destination) => destination.prices.accommodation7.label,
    money: (destination) => destination.prices.accommodation7,
    sortValue: (destination) => destination.prices.accommodation7.min,
  },
  {
    id: "food",
    label: "Food and local transport",
    group: "costs",
    better: "low",
    text: (destination) => destination.prices.foodTransport.label,
    money: (destination) => destination.prices.foodTransport,
    sortValue: (destination) => destination.prices.foodTransport.min,
  },
  {
    id: "pistes",
    label: "Marked pistes",
    group: "skiing",
    better: "high",
    text: (destination) => destination.skiing.pisteLabel,
    sortValue: (destination) => destination.skiing.pisteKm,
  },
  {
    id: "variety",
    label: "Run variety",
    group: "skiing",
    better: "high",
    text: (destination) => destination.skiing.variety.split(".")[0],
    sortValue: (destination) => destination.skiing.varietyScore,
  },
  {
    id: "snow",
    label: "Snow in January",
    group: "skiing",
    better: "high",
    text: (destination) => destination.skiing.snow,
    sortValue: (destination) => destination.skiing.snowScore,
  },
  {
    id: "night",
    label: "Night skiing",
    group: "skiing",
    better: "high",
    text: (destination) => (destination.skiing.nightSkiing ? "Yes" : "No"),
    sortValue: (destination) => (destination.skiing.nightSkiing ? 1 : 0),
  },
  {
    id: "city",
    label: "City life",
    group: "lifestyle",
    better: "high",
    text: (destination) => destination.cityLife.split(".")[0],
    sortValue: (destination) => destination.cityLifeScore,
  },
  {
    id: "foodscene",
    label: "Food",
    group: "lifestyle",
    better: "high",
    text: (destination) => destination.food.scene,
    sortValue: (destination) => destination.food.sceneScore,
  },
  {
    id: "nightlife",
    label: "Nightlife",
    group: "lifestyle",
    better: "high",
    text: (destination) => destination.food.nightlife,
    sortValue: (destination) => destination.food.nightlifeScore,
  },
  {
    id: "activities",
    label: "Off-snow activities",
    group: "lifestyle",
    better: "high",
    text: (destination) => destination.activities.slice(0, 2).map((item) => item.name).join(", "),
    sortValue: (destination) => destination.activityScore,
  },
  {
    id: "moto",
    label: "Motorbike potential",
    group: "lifestyle",
    better: "high",
    text: (destination) => destination.motorbike.operators[0],
    sortValue: (destination) => destination.motorbike.ease,
  },
  {
    id: "flight",
    label: "Flight from Muscat",
    group: "logistics",
    better: "low",
    text: (destination) => destination.travel.flightSummary,
    sortValue: (destination) => destination.travel.flightHours,
  },
  {
    id: "airport",
    label: "Airport to your bed",
    group: "logistics",
    better: "low",
    text: (destination) => destination.travel.airportToStay,
    sortValue: (destination) => destination.travel.airportToStayMinutes,
  },
  {
    id: "daily",
    label: "Each morning to the lift",
    group: "logistics",
    better: "low",
    text: (destination) => destination.travel.dailyToLifts,
    sortValue: (destination) => destination.travel.dailyToLiftsMinutes,
  },
  {
    id: "access",
    label: "Slope access",
    group: "logistics",
    better: "high",
    text: (destination) => destination.stay.timeToLifts,
    sortValue: (destination) => destination.stay.easeOfAccess,
  },
  {
    id: "visa",
    label: "Visa for Omani passports",
    group: "logistics",
    better: "none",
    text: (destination) => destination.practical.visa,
    sortValue: () => null,
  },
];

export function winnersFor(row: CompareRow, list: Destination[]): string[] {
  if (row.better === "none") return [];
  const scored = list
    .map((destination) => ({ slug: destination.slug, value: row.sortValue(destination) }))
    .filter((item): item is { slug: string; value: number } => item.value !== null);
  if (scored.length < 2) return [];
  const target =
    row.better === "low"
      ? Math.min(...scored.map((item) => item.value))
      : Math.max(...scored.map((item) => item.value));
  const winners = scored.filter((item) => item.value === target);
  if (winners.length === scored.length) return [];
  return winners.map((item) => item.slug);
}

export function compareText(row: CompareRow, destination: Destination, currency: Currency): string {
  return row.money ? formatMoney(row.money(destination), currency) : row.text(destination);
}
