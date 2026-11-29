import type { MoneyRange } from "@/data/types";

export const currencies = ["omr", "usd"] as const;
export type Currency = (typeof currencies)[number];

/** Official peg: 1 Omani rial = 2.6008 US dollars. */
export const USD_PER_OMR = 2.6008;

export function formatMoney(range: MoneyRange, currency: Currency): string {
  if (range.min == null || range.max == null) return range.label;
  if (currency === "usd") return range.label;

  const approximate = range.label.trimStart().startsWith("~");
  const min = range.min / USD_PER_OMR;
  const max = range.max / USD_PER_OMR;
  const point = range.min === range.max;
  let digits = point ? 3 : 0;
  let left = roundTo(min, digits);
  let right = roundTo(max, digits);
  if (!point && left === right) {
    digits = 3;
    left = roundTo(min, digits);
    right = roundTo(max, digits);
  }

  const body =
    left === right
      ? `OMR ${formatOmrAmount(left, digits)}`
      : `OMR ${formatOmrAmount(left, digits)}–${formatOmrAmount(right, digits)}`;
  return approximate ? `~${body}` : body;
}

export function moneyBasis(currency: Currency): string {
  if (currency === "omr") {
    return "Shown in Omani rials, converted from US dollars at the peg of 1 OMR = 2.6008 USD. Ranges are rounded to the nearest rial.";
  }
  return "Shown in US dollars.";
}

function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function formatOmrAmount(value: number, digits: number): string {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}
