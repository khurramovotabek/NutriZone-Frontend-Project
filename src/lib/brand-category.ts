/**
 * Brand x category pages (/brands/<brand>/<category>): "Olimp BCAA", "NOW Foods vitaminlar", "Optimum Nutrition whey
 * protein narxi" are real searches that the brand page (every product of the brand) and the category page (every brand)
 * both answer only half-way. A pair gets its own indexable page when it holds at least MIN_PAIR products and is not the
 * whole brand (that would repeat the brand page). Every number on the page is live catalogue data (search facets).
 */
import { localizedPath, type Locale } from "@/i18n/config";
import type { CatalogFacets, Category } from "@/lib/api";
import { entitySlug, type Sluggable } from "@/lib/entity-paths";

export const MIN_PAIR = 4;

export const brandCategoryPath = (brand: Sluggable, category: Sluggable, locale?: string) => `/brands/${entitySlug(brand, locale)}/${entitySlug(category, locale)}`;

/** The pair's unprefixed path in every language (canonical/hreflang, sitemap). */
export function brandCategoryPaths(brand: Sluggable, category: Sluggable): Partial<Record<Locale, string>> {
  const out: Partial<Record<Locale, string>> = {};
  for (const l of ["uz", "ru", "en"] as Locale[]) out[l] = brandCategoryPath(brand, category, l);
  return out;
}

/**
 * Products per category including everything below it: a product sits in one (usually leaf) category, so the facet's
 * direct counts summed up the tree give the exact count of `filter[category_id]=<ancestor>`, which reads the subtree.
 */
export function rollupCategoryCounts(facet: CatalogFacets["category"], categories: Category[]): Map<string, number> {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const out = new Map<string, number>();
  for (const f of facet ?? []) {
    const seen = new Set<string>();
    for (let c = byId.get(f.id); c && !seen.has(c.id); c = c.parent_id ? byId.get(c.parent_id) : undefined) {
      seen.add(c.id);
      out.set(c.id, (out.get(c.id) ?? 0) + f.count);
    }
  }
  return out;
}

export interface PairCategory {
  category: Category;
  count: number;
}

/** The brand's categories that earn a page: MIN_PAIR+ products and fewer than the whole brand, biggest first. */
export function brandCategoryPairs(facet: CatalogFacets["category"], categories: Category[], brandTotal: number): PairCategory[] {
  const counts = rollupCategoryCounts(facet, categories);
  const byId = new Map(categories.map((c) => [c.id, c]));
  return [...counts.entries()]
    .filter(([id, n]) => n >= MIN_PAIR && n < brandTotal && byId.has(id))
    .map(([id, n]) => ({ category: byId.get(id)!, count: n }))
    .sort((a, b) => b.count - a.count || a.category.sort_order - b.category.sort_order);
}

/** Is this pair a page of its own (indexable, in the sitemap)? */
export const isPairPage = (count: number, brandTotal: number) => count >= MIN_PAIR && count < brandTotal;

/** "Vitaminlar" -> "vitaminlar" inside a phrase; "BCAA", "L-karnitin"'s capital "L-", "Omega-3" stay as written.
 *  English names are Title Case ("Testosterone Boosters"), which reads right inside a title as it is. */
export function inPhrase(name: string, locale: Locale = "uz"): string {
  return locale !== "en" && /^\p{Lu}\p{Ll}/u.test(name) && !/^Omega/i.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : name;
}

const SOM: Record<Locale, string> = { uz: "so'm", ru: "сум", en: "sum" };

export function money(value: string | number | null | undefined, locale: Locale): string | null {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n > 0 ? `${n.toLocaleString("en-US").replace(/,/g, " ")} ${SOM[locale]}` : null;
}

export interface PairInput {
  brand: string;
  category: string;
  country: string | null;
  total: number;
  facets: CatalogFacets | undefined;
  /** names of the best sellers (first page, popularity order) */
  top: string[];
}

export interface PairCopy {
  title: string;
  h1: string;
  description: string;
  intro: string;
  statsTitle: string;
  stats: { label: string; value: string }[];
  faqTitle: string;
  faq: { q: string; a: string; link?: { href: string; label: string } }[];
  moreFromBrand: string;
  otherBrands: string;
  allOfBrand: string;
  allOfCategory: string;
}

/** Every heading, the meta description and the FAQ of one pair page, from live facts only. */
export function pairCopy({ brand, category, country, total, facets, top }: PairInput, locale: Locale): PairCopy {
  const kind = inPhrase(category, locale);
  const inStock = facets?.in_stock_count ?? null;
  const onSale = facets?.on_sale_count ?? 0;
  const min = money(facets?.price_range?.min, locale);
  const max = money(facets?.price_range?.max, locale);
  const range = min && max ? (min === max ? min : `${min} – ${max}`) : null;
  const flavours = facets?.flavour?.length ?? 0;
  const sizes = facets?.size?.length ?? 0;
  const best = top.slice(0, 3);
  const delivery = { href: localizedPath("/delivery", locale), label: { uz: "Yetkazib berish shartlari", ru: "Условия доставки", en: "Delivery terms" }[locale] };
  const guide = { href: localizedPath("/blog/original-sport-ozuqasini-qanday-ajratish", locale), label: { uz: "Qalbakisini qanday ajratish — 9 belgi", ru: "Как отличить подделку — 9 признаков", en: "How to spot a fake — 9 signs" }[locale] };

  if (locale === "ru") {
    return {
      title: `${brand} ${kind} — цены в Ташкенте`,
      h1: `${brand}: ${kind}`,
      description: `${brand} ${kind} в NutriZone: ${total} товаров${range ? `, цены ${range}` : ""}${inStock !== null ? `, в наличии ${inStock}` : ""}. Оригинал, доставка по Ташкенту за 1 рабочий день, по Узбекистану — за 2.`,
      intro: `В каталоге NutriZone ${total} товаров ${brand} в разделе «${category}»${country ? ` (бренд из страны: ${country})` : ""}.${best.length ? ` Чаще всего покупают: ${best.join(", ")}.` : ""} Только оригинальная продукция с номером партии и сроком годности на упаковке.`,
      statsTitle: "Коротко",
      stats: [
        { label: "Товаров", value: inStock !== null ? `${total} (в наличии ${inStock})` : String(total) },
        ...(range ? [{ label: "Цены", value: range }] : []),
        ...(sizes > 1 ? [{ label: "Фасовок", value: String(sizes) }] : []),
        ...(flavours > 1 ? [{ label: "Вкусов", value: String(flavours) }] : []),
        ...(onSale > 0 ? [{ label: "Со скидкой", value: String(onSale) }] : []),
      ],
      faqTitle: `Вопросы про ${brand} ${kind}`,
      faq: [
        ...(range ? [{ q: `Сколько стоит ${brand} ${kind}?`, a: `${brand} ${kind} в NutriZone стоит ${range}${onSale > 0 ? `; сейчас ${onSale} товаров со скидкой` : ""}. Точная цена каждой фасовки — в карточке товара.` }] : []),
        ...(best.length ? [{ q: `Какой ${brand} ${kind} выбрать?`, a: `Самые продаваемые сейчас: ${best.join(", ")}. Сравнить фасовки и цену порции можно в карточке каждого товара.` }] : []),
        { q: `Где купить ${brand} ${kind} в Ташкенте?`, a: `На nutrizone.uz или в Telegram-боте: доставка по Ташкенту за 1 рабочий день, в регионы — за 2 рабочих дня, самовывоз из филиала LifeSport бесплатный.`, link: delivery },
        { q: `${brand} в NutriZone оригинал?`, a: `Да. NutriZone продаёт только оригинальную продукцию: на каждой упаковке номер партии и срок годности.`, link: guide },
      ],
      moreFromBrand: `Ещё ${brand} по разделам`,
      otherBrands: `${category}: другие бренды`,
      allOfBrand: `Все товары ${brand}`,
      allOfCategory: `Весь раздел «${category}»`,
    };
  }
  if (locale === "en") {
    return {
      title: `${brand} ${kind} — prices in Tashkent`,
      h1: `${brand}: ${kind}`,
      description: `${brand} ${kind} at NutriZone: ${total} products${range ? `, ${range}` : ""}${inStock !== null ? `, ${inStock} in stock` : ""}. Genuine, delivered in 1 working day in Tashkent and 2 across Uzbekistan.`,
      intro: `NutriZone carries ${total} ${brand} products in ${category}${country ? ` (brand country: ${country})` : ""}.${best.length ? ` Best sellers: ${best.join(", ")}.` : ""} Genuine products only, with the batch number and expiry date on every pack.`,
      statsTitle: "At a glance",
      stats: [
        { label: "Products", value: inStock !== null ? `${total} (${inStock} in stock)` : String(total) },
        ...(range ? [{ label: "Prices", value: range }] : []),
        ...(sizes > 1 ? [{ label: "Pack sizes", value: String(sizes) }] : []),
        ...(flavours > 1 ? [{ label: "Flavours", value: String(flavours) }] : []),
        ...(onSale > 0 ? [{ label: "On sale", value: String(onSale) }] : []),
      ],
      faqTitle: `${brand} ${kind}: questions`,
      faq: [
        ...(range ? [{ q: `How much is ${brand} ${kind}?`, a: `${brand} ${kind} at NutriZone costs ${range}${onSale > 0 ? `; ${onSale} products are on sale now` : ""}. Each pack's exact price is on its product card.` }] : []),
        ...(best.length ? [{ q: `Which ${brand} ${kind} should I pick?`, a: `The best sellers right now: ${best.join(", ")}. Each product card compares its pack sizes and price per serving.` }] : []),
        { q: `Where can I buy ${brand} ${kind} in Tashkent?`, a: `On nutrizone.uz or in our Telegram bot: delivery takes 1 working day in Tashkent and 2 working days to the regions; pickup from a LifeSport branch is free.`, link: delivery },
        { q: `Is ${brand} at NutriZone genuine?`, a: `Yes. NutriZone sells genuine products only: every pack carries its batch number and expiry date.`, link: guide },
      ],
      moreFromBrand: `More ${brand} by category`,
      otherBrands: `${category}: other brands`,
      allOfBrand: `All ${brand} products`,
      allOfCategory: `All of ${category}`,
    };
  }
  return {
    title: `${brand} ${kind} — narxi Toshkentda`,
    h1: `${brand}: ${kind}`,
    description: `NutriZone'da ${brand} ${kind}: ${total} ta mahsulot${range ? `, narxi ${range}` : ""}${inStock !== null ? `, ${inStock} tasi mavjud` : ""}. Original, Toshkent bo'ylab 1 ish kunida, viloyatlarga 2 ish kunida yetkazamiz.`,
    intro: `NutriZone katalogida ${brand} brendining «${category}» bo'limida ${total} ta mahsuloti bor${country ? ` (brend davlati: ${country})` : ""}.${best.length ? ` Eng ko'p sotilganlari: ${best.join(", ")}.` : ""} Faqat original mahsulot: har bir qadoqda partiya raqami va yaroqlilik muddati yozilgan.`,
    statsTitle: "Qisqacha",
    stats: [
      { label: "Mahsulotlar", value: inStock !== null ? `${total} ta (${inStock} tasi mavjud)` : `${total} ta` },
      ...(range ? [{ label: "Narxlar", value: range }] : []),
      ...(sizes > 1 ? [{ label: "Hajmlar", value: `${sizes} xil` }] : []),
      ...(flavours > 1 ? [{ label: "Ta'mlar", value: `${flavours} xil` }] : []),
      ...(onSale > 0 ? [{ label: "Chegirmada", value: `${onSale} ta` }] : []),
    ],
    faqTitle: `${brand} ${kind} haqida savollar`,
    faq: [
      ...(range ? [{ q: `${brand} ${kind} narxi qancha?`, a: `NutriZone'da ${brand} ${kind} narxi ${range}${onSale > 0 ? `; hozir ${onSale} ta mahsulot chegirmada` : ""}. Har bir hajmning aniq narxi — mahsulot kartochkasida.` }] : []),
      ...(best.length ? [{ q: `Qaysi ${brand} mahsulotini tanlash kerak?`, a: `Hozir eng ko'p sotilayotganlari: ${best.join(", ")}. Hajmlar va bir porsiya narxini har bir mahsulot kartochkasida solishtirish mumkin.` }] : []),
      { q: `${brand} ${kind}ni Toshkentda qayerdan sotib olsa bo'ladi?`, a: `nutrizone.uz saytida yoki Telegram bot orqali: Toshkent bo'ylab 1 ish kunida, viloyatlarga 2 ish kunida yetkazamiz, LifeSport filialidan olib ketish bepul.`, link: delivery },
      { q: `NutriZone'dagi ${brand} originalmi?`, a: `Ha. NutriZone faqat original mahsulot sotadi: har bir qadoqda partiya raqami va yaroqlilik muddati bor.`, link: guide },
    ],
    moreFromBrand: `${brand}: boshqa bo'limlar`,
    otherBrands: `${category}: boshqa brendlar`,
    allOfBrand: `${brand} — barcha mahsulotlar`,
    allOfCategory: `«${category}» — butun bo'lim`,
  };
}
