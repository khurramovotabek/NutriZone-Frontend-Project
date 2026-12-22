import { describe, expect, it } from "vitest";
import { buildStoreSeo, hoursSummary, branchShortName } from "./store-seo";
import type { StoreDetail, StoreListItem } from "./store-api";

const wh = { mon: { open: "10:00", close: "20:00", closed: false }, tue: { open: "10:00", close: "20:00", closed: false }, wed: { open: "10:00", close: "20:00", closed: false }, thu: { open: "10:00", close: "20:00", closed: false }, fri: { open: "10:00", close: "20:00", closed: false }, sat: { open: "10:00", close: "19:00", closed: false }, sun: { open: "", close: "", closed: true } };
const p = (pid: string, brand: string, cat: string, qty = 1) => ({ id: 1, product_variant_id: pid + "v", product_id: pid, name: pid, sku: pid, image_url: null, quantity: qty, brand: { name: brand, slug: brand.toLowerCase() }, category: { name: cat, slug: cat.toLowerCase() } });
const store = {
  id: "s", name: "NutriZone Next", slug: "nutrizone-next", status: "active", city: "Toshkent", district: "Yakkasaroy", address: "Bobur ko'chasi, 8",
  latitude: 41.296, longitude: 69.25, landmark: "", pickup_enabled: true, phone_numbers: ["+998771189916"], telegram_username: "nutrizonepit", working_hours: wh,
  products: [p("a", "ON", "Protein"), p("a", "ON", "Protein"), p("b", "ON", "Protein"), p("c", "Olimp", "Kreatin"), p("d", "X", "Y", 0)],
} as unknown as StoreDetail;
const other = (slug: string, city: string, lat: number, lng: number) => ({ name: slug, slug, city, district: "", status: "active", latitude: lat, longitude: lng }) as unknown as StoreListItem;

describe("store seo", () => {
  it("folds equal days", () => {
    expect(hoursSummary(wh, "uz")).toBe("Du–Ju 10:00–20:00, Sh 10:00–19:00, Ya dam olish");
    expect(hoursSummary(wh, "en")).toBe("Mon–Fri 10:00–20:00, Sat 10:00–19:00, Sun closed");
  });
  it("counts distinct in-stock products per category and brand", () => {
    const v = buildStoreSeo(store, [], "uz");
    expect(v.categories).toEqual([{ name: "Protein", slug: "protein", count: 2 }, { name: "Kreatin", slug: "kreatin", count: 1 }]);
    expect(v.brands[0]).toEqual({ name: "ON", slug: "on", count: 2 });
    expect(v.intro.join(" ")).toContain("3 xil mahsulot");
    expect(v.faq.length).toBe(5);
  });
  it("prefers same-city branches, nearest first, never itself", () => {
    const v = buildStoreSeo(store, [store as unknown as StoreListItem, other("far", "Toshkent", 41.35, 69.3), other("near", "Toshkent", 41.3, 69.25), other("sam", "Samarqand", 39.6, 66.9)], "ru");
    expect(v.nearby.map((n) => n.slug)).toEqual(["near", "far"]);
  });
  it("lowers category names mid-sentence but keeps acronyms", () => {
    const s2 = { ...store, products: [p("a", "ON", "Creatine Monohydrate"), p("b", "ON", "BCAA"), p("c", "ON", "O'simlik ekstraktlari")] } as unknown as StoreDetail;
    expect(buildStoreSeo(s2, [], "en").intro[1]).toContain("creatine monohydrate (1)");
    expect(buildStoreSeo(s2, [], "en").intro[1]).toContain("BCAA (1)");
    expect(buildStoreSeo(s2, [], "uz").intro[1]).toContain("o'simlik ekstraktlari (1)");
  });
  it("short names", () => expect(branchShortName("NutriZone Next")).toBe("Next"));
});
