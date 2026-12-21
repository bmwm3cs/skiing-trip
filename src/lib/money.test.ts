import { describe, expect, it } from "vitest";
import { formatPrice } from "./money";

describe("formatPrice", () => {
  it("shows rials as given", () => {
    expect(formatPrice(265, "omr")).toBe("OMR 265");
  });

  it("converts to whole dollars at the peg", () => {
    expect(formatPrice(265, "usd")).toBe("$689");
    expect(formatPrice(1000, "usd")).toBe("$2,601");
  });
});
