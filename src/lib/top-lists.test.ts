import { describe, expect, it } from "vitest";
import { TOP_COPY, TOP_KINDS, fill, sum, topKind, topKindForCategory } from "./top-lists";

describe("top lists", () => {
  it("has full copy for every kind in every language", () => {
    for (const k of TOP_KINDS) {
      for (const l of ["uz", "ru", "en"] as const) {
        expect(k.noun[l]).toBeTruthy();
        expect(k.tips[l].length).toBeGreaterThanOrEqual(3);
        expect(k.faq[l].q && k.faq[l].a).toBeTruthy();
      }
    }
    expect(new Set(TOP_KINDS.map((k) => k.slug)).size).toBe(TOP_KINDS.length);
    expect(Object.keys(TOP_COPY.ru).sort()).toEqual(Object.keys(TOP_COPY.uz).sort());
    expect(Object.keys(TOP_COPY.en).sort()).toEqual(Object.keys(TOP_COPY.uz).sort());
  });

  it("fills templates and formats so'm", () => {
    expect(fill("top {n} {x}", { n: 10 })).toBe("top 10 {x}");
    expect(sum(1250000)).toBe("1 250 000");
    expect(sum("450000.00")).toBe("450 000");
    expect(sum(null)).toBe("—");
  });

  it("finds the list for a category or its nearest ancestor", () => {
    expect(topKindForCategory(["whey-protein", "proteinlar", "sport-ozuqalari"])?.slug).toBe("protein");
    expect(topKindForCategory(["izolyat", "proteinlar"])?.slug).toBe("izolyat");
    expect(topKindForCategory(["shakerlar"])).toBeNull();
    expect(topKind("kreatin")?.category).toBe("kreatin");
  });
});
