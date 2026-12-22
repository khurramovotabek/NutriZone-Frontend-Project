import { describe, expect, it } from "vitest";
import { categoryFaq } from "./category-faq";

const base = { heading: "Kazein", inStock: 6, minPrice: 290000, maxPrice: 1050000, cheapest: "OstroVit Micellar Casein — qulupnay ta’mi, 700 g", popular: ["ON Casein — 1.8 kg", "ON Casein — 900 g", "Dymatize Elite Casein"], brands: ["Optimum Nutrition", "Dymatize", "OstroVit"], onSale: 2, topHref: "/top/protein", saleHref: "/products?category=x&sale=1" };

describe("category faq", () => {
  it("builds every question from live data", () => {
    const v = categoryFaq(base, "uz")!;
    expect(v.faq.map((f) => f.q)).toEqual(["Kazein narxi qancha?", "Qaysi brendlar bor?", "Eng ko'p sotilayotganlari qaysi?", "Chegirma bormi?", "NutriZone'dagi mahsulotlar originalmi?", "Qancha vaqtda yetkaziladi?"]);
    expect(v.faq[0].a).toContain("290 000 so'mdan 1 050 000 so'mgacha");
    expect(v.faq[0].a).toContain("OstroVit Micellar Casein.");
    expect(v.faq[2].a).toBe("Hozir eng ommaboplari: ON Casein va Dymatize Elite Casein.");
  });
  it("drops questions without data", () => {
    const v = categoryFaq({ ...base, brands: ["ON"], onSale: 0, popular: [], minPrice: null, topHref: null, saleHref: null }, "en")!;
    expect(v.faq.map((f) => f.q)).toEqual(["Are the products at NutriZone genuine?", "How fast is delivery?"]);
  });
  it("prefixes ru/en links and skips empty shelves", () => {
    expect(categoryFaq(base, "ru")!.faq[0].link?.href).toBe("/ru/top/protein");
    expect(categoryFaq({ ...base, inStock: 0 }, "uz")).toBeNull();
  });
});

describe("category faq, one product", () => {
  it("no ranking and no 'from' price for a single product", () => {
    const v = categoryFaq({ heading: "Klassik shakerlar", inStock: 1, minPrice: 30000, maxPrice: 30000, cheapest: "NutriZone sheykeri", popular: ["NutriZone sheykeri"], brands: [], onSale: 0 }, "uz")!;
    expect(v.faq[0].a).toBe("Hozir NutriZone'da bu bo'limda 1 ta mahsulot mavjud, narxi 30 000 so'm.");
    expect(v.faq.some((f) => f.q.startsWith("Eng ko'p"))).toBe(false);
  });
});

describe("category faq, russian plurals", () => {
  it("agrees the noun with the number", () => {
    const a = (n: number) => categoryFaq({ heading: "Казеин", inStock: n, minPrice: 1000, maxPrice: 2000, cheapest: null, popular: [], brands: [], onSale: 0 }, "ru")!.faq[0].a;
    expect(a(1)).toContain("1 товар в");
    expect(a(3)).toContain("3 товара в");
    expect(a(12)).toContain("12 товаров в");
    expect(a(21)).toContain("21 товар в");
  });
});
