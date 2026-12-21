export const currencies = ["omr", "usd"] as const;
export type Currency = (typeof currencies)[number];

/** Official peg: 1 Omani rial = 2.6008 US dollars. */
export const USD_PER_OMR = 2.6008;

export function formatPrice(omr: number, currency: Currency): string {
  if (currency === "usd") return `$${Math.round(omr * USD_PER_OMR).toLocaleString("en-US")}`;
  return `OMR ${Math.round(omr).toLocaleString("en-US")}`;
}
