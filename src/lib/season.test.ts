import { describe, expect, it } from "vitest";
import { isNewYearEve, seasonOf, tashkentDate } from "./season";
import { queryFromPath } from "@/components/NotFoundSuggestions";

describe("seasons follow the Tashkent calendar", () => {
  it("maps every month to its season", () => {
    expect([12, 1, 2].map(seasonOf)).toEqual(["winter", "winter", "winter"]);
    expect([3, 4, 5].map(seasonOf)).toEqual(["spring", "spring", "spring"]);
    expect([6, 7, 8].map(seasonOf)).toEqual(["summer", "summer", "summer"]);
    expect([9, 10, 11].map(seasonOf)).toEqual(["autumn", "autumn", "autumn"]);
  });
  it("puts the Santa hat on only in December", () => {
    expect(isNewYearEve(12)).toBe(true);
    expect(isNewYearEve(1)).toBe(false);
  });
  it("reads the date in Tashkent, not the device zone", () => {
    // 31 Dec 20:00 UTC is already 1 January in Tashkent (UTC+5)
    expect(tashkentDate(new Date("2026-12-31T20:00:00Z"))).toEqual({ month: 1, day: 1 });
  });
});

describe("a broken link becomes a search", () => {
  it("keeps the product words of the last segment", () => {
    expect(queryFromPath("/products/olimp-whey-protein-complex-100-2-27kg")).toBe("olimp whey protein complex 100 2");
    expect(queryFromPath("/ru/products/kreatin_monogidrat")).toBe("kreatin monogidrat");
  });
  it("drops route words, ids and hashes", () => {
    expect(queryFromPath("/products/3f2a9c1e7b6d4e21")).toBe("");
    expect(queryFromPath("/categories")).toBe("");
    expect(queryFromPath("/brands/optimum%20nutrition")).toBe("optimum nutrition");
  });
});
