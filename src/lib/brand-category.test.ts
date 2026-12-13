import { describe, expect, it } from "vitest";
import type { Category } from "@/lib/api";
import { brandCategoryPairs, brandCategoryPath, inPhrase, pairCopy, rollupCategoryCounts } from "./brand-category";

const cat = (id: string, parent: string | null, name = id): Category => ({ id, parent_id: parent, name, sort_order: 0, image_url: null, slug: id, slugs: { uz: id, ru: `${id}-ru`, en: `${id}-en` } });
const tree = [cat("sport", null), cat("protein", "sport"), cat("whey", "protein"), cat("isolate", "protein"), cat("vit", null)];

describe("brand x category pairs", () => {
  it("rolls leaf counts up to every ancestor", () => {
    const m = rollupCategoryCounts([{ id: "whey", name: "", count: 3 }, { id: "isolate", name: "", count: 2 }, { id: "vit", name: "", count: 6 }], tree);
    expect(m.get("protein")).toBe(5);
    expect(m.get("sport")).toBe(5);
    expect(m.get("vit")).toBe(6);
  });

  it("keeps pairs of 4+ that are not the whole brand", () => {
    const pairs = brandCategoryPairs([{ id: "whey", name: "", count: 3 }, { id: "isolate", name: "", count: 2 }, { id: "vit", name: "", count: 6 }], tree, 11);
    expect(pairs.map((p) => [p.category.id, p.count])).toEqual([["vit", 6], ["protein", 5], ["sport", 5]]);
    // a brand that only sells protein: its protein page would repeat the brand page
    expect(brandCategoryPairs([{ id: "whey", name: "", count: 5 }], tree, 5)).toEqual([]);
  });

  it("builds per-language paths from both slugs", () => {
    expect(brandCategoryPath({ id: "b", slugs: { uz: "olimp", ru: "olimp" } }, tree[1], "ru")).toBe("/brands/olimp/protein-ru");
  });

  it("lowercases plain words in a phrase but keeps acronyms", () => {
    expect(inPhrase("Vitaminlar")).toBe("vitaminlar");
    expect(inPhrase("BCAA")).toBe("BCAA");
    expect(inPhrase("L-karnitin")).toBe("L-karnitin");
    expect(inPhrase("Omega-3")).toBe("Omega-3");
    expect(inPhrase("Testosterone Boosters", "en")).toBe("Testosterone Boosters");
  });

  it("states only live facts", () => {
    const c = pairCopy({ brand: "Olimp", category: "BCAA", country: null, total: 8, facets: { price_range: { min: "150000", max: "420000" }, in_stock_count: 6 }, top: ["A", "B"] }, "uz");
    expect(c.title).toBe("Olimp BCAA — narxi Toshkentda");
    expect(c.description).toContain("8 ta mahsulot, narxi 150 000 so'm – 420 000 so'm, 6 tasi mavjud");
    expect(c.faq[0].a).toContain("150 000 so'm – 420 000 so'm");
    expect(c.intro).not.toContain("davlati");
    const bare = pairCopy({ brand: "Olimp", category: "BCAA", country: null, total: 4, facets: undefined, top: [] }, "ru");
    expect(bare.faq.some((f) => f.q.startsWith("Сколько"))).toBe(false);
  });
});
