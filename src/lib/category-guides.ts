/**
 * Which blog articles explain which part of the catalogue: a category page links to the guides for itself or its
 * nearest ancestor (category page -> article -> category page), so search engines see each topic covered in depth and
 * shoppers get the "how to take it" answer next to the products. Keys are the categories' Uzbek slugs.
 */
import type { Category } from "@/lib/api";

const GUIDES: Record<string, string[]> = {
  "sport-ozuqalari": ["boshlovchilar-uchun-sport-ozuqalari", "original-sport-ozuqasini-qanday-ajratish", "toshkentda-sport-ozuqalari-qayerdan-olish"],
  proteinlar: ["protein-qanday-ichiladi", "gainer-yoki-protein", "original-sport-ozuqasini-qanday-ajratish"],
  kreatin: ["kreatin-qanday-ichiladi", "boshlovchilar-uchun-sport-ozuqalari"],
  geynerlar: ["gainer-yoki-protein", "protein-qanday-ichiladi"],
  aminokislotalar: ["bcaa-nima-va-qanday-ichiladi", "protein-qanday-ichiladi"],
  "pre-workout": ["pre-workout-nima-va-qanday-ichiladi", "kreatin-qanday-ichiladi"],
  pump: ["pre-workout-nima-va-qanday-ichiladi"],
  "yog-yoquvchilar": ["ozish-uchun-sport-ozuqalari", "pre-workout-nima-va-qanday-ichiladi"],
  termogeniklar: ["ozish-uchun-sport-ozuqalari"],
  "l-karnitin": ["ozish-uchun-sport-ozuqalari"],
  omega: ["omega-3-qanday-ichiladi", "vitamin-d3-qanday-ichiladi"],
  "vitamin-d3": ["vitamin-d3-qanday-ichiladi", "omega-3-qanday-ichiladi"],
  kollagen: ["kollagen-qanday-ichiladi"],
  "bogimlar-salomatligi": ["kollagen-qanday-ichiladi", "omega-3-qanday-ichiladi"],
  vitaminlar: ["vitamin-d3-qanday-ichiladi", "omega-3-qanday-ichiladi", "boshlovchilar-uchun-sport-ozuqalari"],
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
