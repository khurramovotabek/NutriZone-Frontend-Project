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

/**
 * Sub-categories whose own name only makes sense under their parent ("Erkaklar uchun", "Stimulyatorli", "Klassik"):
 * the page title names the product kind too, as a shopper would search for it.
 */
const FULL_NAMES: Record<string, Partial<Record<string, string>>> = {
  "ayollar-uchun": { uz: "Ayollar uchun multivitaminlar", ru: "Мультивитамины для женщин", en: "Women's Multivitamins" },
  "erkaklar-uchun": { uz: "Erkaklar uchun multivitaminlar", ru: "Мультивитамины для мужчин", en: "Men's Multivitamins" },
  kundalik: { uz: "Kundalik multivitaminlar", ru: "Мультивитамины на каждый день", en: "Daily Multivitamins" },
  "sport-uchun": { uz: "Sportchilar uchun multivitaminlar", ru: "Мультивитамины для спортсменов", en: "Multivitamins for Athletes" },
  hardcore: { uz: "Hardcore pre-workout", ru: "Hardcore предтреники", en: "Hardcore Pre-Workout" },
  stimulyatorli: { uz: "Stimulyatorli pre-workout", ru: "Предтреники со стимуляторами", en: "Stimulant Pre-Workout" },
  stimulyatorsiz: { uz: "Stimulyatorsiz pre-workout", ru: "Предтреники без стимуляторов", en: "Stim-Free Pre-Workout" },
  klassik: { uz: "Klassik shakerlar", ru: "Классические шейкеры", en: "Classic Shakers" },
  "blender-shaker": { en: "Blender Shakers" },
  "smart-shaker": { uz: "Smart shakerlar", en: "Smart Shakers" },
  tiklanish: { uz: "Tiklanish uchun sport ozuqalari", ru: "Спортпит для восстановления", en: "Recovery Supplements" },
  performance: { uz: "Chidamlilik va kuch uchun (performance)", en: "Performance Supplements" },
  pump: { uz: "Pamp uchun sport ozuqalari (pump)", ru: "Добавки для пампа", en: "Pump Supplements" },
  hydration: { uz: "Elektrolit va izotoniklar (hydration)", ru: "Электролиты и изотоники", en: "Electrolytes & Isotonic Drinks" },
  izotonik: { uz: "Izotonik ichimliklar", ru: "Изотоники (изотонические напитки)", en: "Isotonic Drinks" },
  uglevodlar: { uz: "Uglevodlar (karbo) sportchilar uchun", ru: "Углеводы для спортсменов", en: "Carbohydrate Supplements" },
  omega: { uz: "Omega yog' kislotalari", ru: "Омега жирные кислоты", en: "Omega Fatty Acids" },
  testosteron: { uz: "Testosteron uchun qo'shimchalar", ru: "Добавки для тестостерона" },
  kazein: { uz: "Kazein protein", ru: "Казеиновый протеин", en: "Casein Protein" },
  gidrolizat: { uz: "Gidrolizat protein (hydrolyzed whey)", ru: "Гидролизат сывороточного протеина" },
  izolyat: { ru: "Изолят сывороточного протеина" },
  butilkalar: { uz: "Sport butilkalari", ru: "Спортивные бутылки", en: "Sports Bottles" },
  gallonlar: { uz: "Gallon suv idishlari", ru: "Галлоны для воды" },
  lyamkalar: { uz: "Lyamkalar (zal uchun)", ru: "Лямки для тяги", en: "Lifting Straps" },
  qolqoplar: { uz: "Zal uchun qo'lqoplar", ru: "Перчатки для зала", en: "Gym Gloves" },
  "atletik-kamarlar": { en: "Weightlifting Belts" },
  futbolkalar: { uz: "Sport futbolkalari", ru: "Спортивные футболки", en: "Sports T-Shirts" },
  shortilar: { uz: "Sport shortilari", ru: "Спортивные шорты", en: "Sports Shorts" },
  paypoqlar: { uz: "Sport paypoqlari", ru: "Спортивные носки", en: "Sports Socks" },
  xudilar: { uz: "Sport xudilari", ru: "Спортивные худи", en: "Sports Hoodies" },
};

/** The page's H1: the full name a sub-category needs on its own ("Stim" -> "Stimulant Pre-Workout"), so the heading
 *  matches the title's keyword; the bracketed search synonyms stay in the title only. */
export function categoryHeading(category: Category, locale: string): string {
  return FULL_NAMES[category.slugs?.uz ?? category.slug ?? ""]?.[locale] ?? category.name;
}

/** "Rux (zinc)" or "Erkaklar uchun multivitaminlar" for the page title, or the plain name. */
export function categoryTitleName(category: Category, locale: string): string {
  const full = FULL_NAMES[category.slugs?.uz ?? category.slug ?? ""]?.[locale];
  if (full) return full;
  const extra = KEYWORDS[category.slugs?.uz ?? category.slug ?? ""]?.[locale];
  return extra && !category.name.toLowerCase().includes(extra.toLowerCase()) ? `${category.name} (${extra})` : category.name;
}
