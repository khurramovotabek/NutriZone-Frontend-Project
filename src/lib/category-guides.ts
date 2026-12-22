/**
 * Which blog articles explain which part of the catalogue: a category page links to the guides for itself or its
 * nearest ancestor (category page -> article -> category page), so search engines see each topic covered in depth and
 * shoppers get the "how to take it" answer next to the products. Keys are the categories' Uzbek slugs.
 */
import type { Category } from "@/lib/api";

const GUIDES: Record<string, string[]> = {
  "sport-ozuqalari": ["boshlovchilar-uchun-sport-ozuqalari", "original-sport-ozuqasini-qanday-ajratish", "toshkentda-sport-ozuqalari-qayerdan-olish"],
  proteinlar: ["protein-qanday-ichiladi", "protein-turlari-izolyat-konsentrat-gidrolizat", "gainer-yoki-protein"],
  izolyat: ["protein-turlari-izolyat-konsentrat-gidrolizat", "protein-qanday-ichiladi"],
  gidrolizat: ["protein-turlari-izolyat-konsentrat-gidrolizat", "protein-qanday-ichiladi"],
  kazein: ["kazein-qanday-ichiladi", "protein-turlari-izolyat-konsentrat-gidrolizat", "massa-olish-uchun-sport-ozuqalari"],
  "vegan-protein": ["protein-turlari-izolyat-konsentrat-gidrolizat", "protein-qanday-ichiladi"],
  kreatin: ["kreatin-qanday-ichiladi", "massa-olish-uchun-sport-ozuqalari", "boshlovchilar-uchun-sport-ozuqalari"],
  geynerlar: ["massa-olish-uchun-sport-ozuqalari", "gainer-yoki-protein", "protein-qanday-ichiladi"],
  aminokislotalar: ["bcaa-nima-va-qanday-ichiladi", "glutamin-qanday-ichiladi", "protein-qanday-ichiladi"],
  glutamin: ["glutamin-qanday-ichiladi", "bcaa-nima-va-qanday-ichiladi"],
  tiklanish: ["glutamin-qanday-ichiladi", "elektrolitlar-nima-uchun-kerak", "magniy-qanday-ichiladi"],
  elektrolitlar: ["elektrolitlar-nima-uchun-kerak", "magniy-qanday-ichiladi"],
  izotonik: ["elektrolitlar-nima-uchun-kerak"],
  uglevodlar: ["elektrolitlar-nima-uchun-kerak", "massa-olish-uchun-sport-ozuqalari"],
  "pre-workout": ["pre-workout-nima-va-qanday-ichiladi", "kreatin-qanday-ichiladi"],
  pump: ["pre-workout-nima-va-qanday-ichiladi"],
  "yog-yoquvchilar": ["ozish-uchun-sport-ozuqalari", "l-karnitin-qanday-ichiladi", "pre-workout-nima-va-qanday-ichiladi"],
  termogeniklar: ["ozish-uchun-sport-ozuqalari"],
  "l-karnitin": ["l-karnitin-qanday-ichiladi", "ozish-uchun-sport-ozuqalari"],
  omega: ["omega-3-qanday-ichiladi", "vitamin-d3-qanday-ichiladi"],
  "vitamin-d3": ["vitamin-d3-qanday-ichiladi", "omega-3-qanday-ichiladi"],
  kollagen: ["kollagen-qanday-ichiladi", "ayollar-uchun-sport-ozuqalari"],
  magniy: ["magniy-qanday-ichiladi", "vitamin-d3-qanday-ichiladi"],
  minerallar: ["magniy-qanday-ichiladi", "multivitamin-qanday-tanlanadi", "elektrolitlar-nima-uchun-kerak"],
  "soglom-uyqu": ["melatonin-qanday-ichiladi", "magniy-qanday-ichiladi"],
  melatonin: ["melatonin-qanday-ichiladi", "magniy-qanday-ichiladi"],
  "uyqu-kompleksi": ["melatonin-qanday-ichiladi", "magniy-qanday-ichiladi"],
  "ayollar-uchun": ["ayollar-uchun-sport-ozuqalari", "kollagen-qanday-ichiladi", "vitamin-d3-qanday-ichiladi"],
  "bogimlar-salomatligi": ["kollagen-qanday-ichiladi", "omega-3-qanday-ichiladi"],
  vitaminlar: ["multivitamin-qanday-tanlanadi", "vitamin-d3-qanday-ichiladi", "omega-3-qanday-ichiladi"],
  multivitaminlar: ["multivitamin-qanday-tanlanadi", "vitamin-d3-qanday-ichiladi"],
  "erkaklar-uchun": ["multivitamin-qanday-tanlanadi", "vitamin-d3-qanday-ichiladi"],
  "bolalar-multivitaminlari": ["multivitamin-qanday-tanlanadi", "vitamin-d3-qanday-ichiladi"],
};

/** Article slugs for `category`: its own list, else the closest ancestor's (at most 3). */
export function guidesFor(category: Category, all: Category[]): string[] {
  const byId = new Map(all.map((c) => [c.id, c]));
  for (let c: Category | undefined = category, n = 0; c && n < 8; c = c.parent_id ? byId.get(c.parent_id) : undefined, n++) {
    const list = GUIDES[c.slugs?.uz ?? c.slug ?? ""];
    if (list) return list.slice(0, 3);
  }
  return [];
}
