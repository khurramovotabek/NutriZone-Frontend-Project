import { describe, expect, it } from "vitest";
import { relevantFacetCategories } from "./useGlobalSearch";

describe("relevantFacetCategories", () => {
  const kreatin = [
    { id: "1", name: "Kreatin monogidrat", count: 67 },
    { id: "2", name: "Kreatin", count: 9 },
    { id: "3", name: "Kreatin HCL", count: 5 },
    { id: "4", name: "Izolyat", count: 1 },
    { id: "5", name: "Whey protein", count: 1 },
  ];

  it("drops categories that only hold a stray match", () => {
    expect(relevantFacetCategories(kreatin, "kreatin").map((c) => c.name)).toEqual(["Kreatin monogidrat", "Kreatin", "Kreatin HCL"]);
  });

  it("keeps a small category whose own name has the query", () => {
    expect(relevantFacetCategories([{ id: "a", name: "Protein", count: 40 }, { id: "b", name: "Protein batonchik", count: 1 }], "protein")).toHaveLength(2);
  });

  it("keeps every category when the result set is tiny", () => {
    expect(relevantFacetCategories([{ id: "a", name: "BCAA", count: 2 }, { id: "b", name: "Aminokislotalar", count: 1 }, { id: "c", name: "X", count: 0 }], "xtend")).toHaveLength(2);
  });
});
