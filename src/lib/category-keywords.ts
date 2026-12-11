/**
 * The other name shoppers type for a category, shown in brackets in its page title: "Rux (zinc)", "Kreatin (creatine)".
 * Uzbek shoppers search with the Latin/English label word as often as the Uzbek one, and a title that carries both
 * matches either query. Keys are the categories' Uzbek slugs; a locale without an entry keeps the plain name.
 */
import type { Category } from "@/lib/api";

const KEYWORDS: Record<string, Partial<Record<string, string>>> = {
  "sport-ozuqalari": { uz: "sport pit", ru: "спортпит" },
  proteinlar: { uz: "whey protein" },
  "whey-protein": { uz: "zardob oqsili" },
  izolyat: { uz: "isolate" },
  kreatin: { uz: "creatine" },
  "kreatin-monogidrat": { uz: "creatine" },
  geynerlar: { uz: "gainer" },
  "mass-gainer": { uz: "geyner" },
  aminokislotalar: { uz: "BCAA, EAA" },
  glutamin: { uz: "glutamine" },
  "l-karnitin": { uz: "L-carnitine" },
  "yog-yoquvchilar": { uz: "fat burner" },
  "pre-workout": { uz: "predtren" },
  vitaminlar: { uz: "vitamin va minerallar" },
  multivitaminlar: { uz: "multivitamin" },
  minerallar: { uz: "rux, magniy, kalsiy" },
  rux: { uz: "zinc" },
  magniy: { uz: "magnesium" },
  kalsiy: { uz: "calcium" },
  temir: { uz: "iron" },
  omega: { uz: "baliq yog'i" },
  "omega-3": { uz: "baliq yog'i" },
  "vitamin-d3": { uz: "D vitamini" },
  kollagen: { uz: "collagen" },
  melatonin: { uz: "uyqu uchun" },
};

/** "Rux (zinc)" for the page title, or the plain name. */
export function categoryTitleName(category: Category, locale: string): string {
  const extra = KEYWORDS[category.slugs?.uz ?? category.slug ?? ""]?.[locale];
  return extra && !category.name.toLowerCase().includes(extra.toLowerCase()) ? `${category.name} (${extra})` : category.name;
}
