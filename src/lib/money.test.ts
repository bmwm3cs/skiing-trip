import { describe, expect, it } from "vitest";
import { formatMoney, moneyBasis } from "./money";
import type { MoneyRange } from "@/data/types";

function range(label: string, min: number | null, max: number | null): MoneyRange {
  return { label, min, max, confidence: min == null ? "unconfirmed" : "estimate" };
}

describe("formatMoney", () => {
  it("leaves prices with no number unchanged", () => {
    expect(formatMoney(range("Not confirmed", null, null), "omr")).toBe("Not confirmed");
    expect(formatMoney(range("Not confirmed", null, null), "usd")).toBe("Not confirmed");
  });

  it("keeps the researched dollar label", () => {
    expect(formatMoney(range("$80–150", 80, 150), "usd")).toBe("$80–150");
  });

  it("converts a range to the nearest rial", () => {
    expect(formatMoney(range("$80–150", 80, 150), "omr")).toBe("OMR 31–58");
    expect(formatMoney(range("$380–700", 380, 700), "omr")).toBe("OMR 146–269");
  });

  it("converts a single price to baisa and keeps the approximate mark", () => {
    expect(formatMoney(range("~$46", 46, 46), "omr")).toBe("~OMR 17.687");
  });
});

describe("moneyBasis", () => {
  it("names the currency on screen", () => {
    expect(moneyBasis("omr")).toContain("Omani rials");
    expect(moneyBasis("usd")).toContain("US dollars");
  });
});
