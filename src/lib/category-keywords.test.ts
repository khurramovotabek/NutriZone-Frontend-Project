import { describe, expect, it } from "vitest";
import { categoryHeading, categoryTitleName } from "./category-keywords";
import type { Category } from "./api";

const cat = (name: string, uz: string) => ({ id: "x", name, slug: uz, slugs: { uz } }) as unknown as Category;

describe("category heading", () => {
  it("uses the full name a sub-category needs on its own", () => {
    expect(categoryHeading(cat("Stim", "stimulyatorli"), "en")).toBe("Stimulant Pre-Workout");
    expect(categoryHeading(cat("Для мужчин", "erkaklar-uchun"), "ru")).toBe("Мультивитамины для мужчин");
  });
  it("keeps the plain name (no bracketed synonyms) elsewhere", () => {
    expect(categoryHeading(cat("Rux", "rux"), "uz")).toBe("Rux");
    expect(categoryTitleName(cat("Rux", "rux"), "uz")).toBe("Rux (zinc)");
  });
});
