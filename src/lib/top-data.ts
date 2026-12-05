import { getBrandNameMap, getCategories, getProductBySlug, searchProducts, type Category, type ProductCard } from "@/lib/api";
import type { TopKind } from "@/lib/top-lists";

/** How many places a list shows, and how many best sellers are read (with label facts) to pick the best-value ones. */
export const TOP_N = 10;
const POOL = 20;

export interface TopRow {
  product: ProductCard;
  brand: string | null;
  price: number | null;
  size: string | null;
  servings: number | null;
  perServing: number | null;
  per25: number | null;
}

export interface TopData {
  category: Category;
  categories: Category[];
  /** products of the category (and below) in stock now */
  count: number;
  rows: TopRow[];
  /** best price per serving (or per 25 g protein) among the pool, cheapest first, at most 5 */
  value: TopRow[];
  minPrice: number | null;
  maxPrice: number | null;
  /** lowest price per serving / per 25 g protein among the pool */
  cheapestServing: number | null;
  cheapest25: number | null;
  brands: string[];
}

const num = (v: string | number | null | undefined) => {
  const n = typeof v === "string" ? Number(v) : v;
  return n != null && Number.isFinite(n) && n > 0 ? n : null;
};

/**
 * The live list for one kind: in-stock products of its category, best sellers first (the catalogue's own
 * `-popularity` order: units sold, then stock), each read in full for its label facts -- servings and the price per
 * serving computed by the backend (card_numbers.py), never estimated here. Null when the category is missing.
 */
export async function loadTop(kind: TopKind, locale: string): Promise<TopData | null> {
  const [{ data: categories }, brandNames] = await Promise.all([getCategories(locale), getBrandNameMap().catch(() => ({}) as Record<string, string>)]);
  const category = categories.find((c) => (c.slugs?.uz ?? c.slug) === kind.category);
  if (!category) return null;

  const res = await searchProducts({ q: "", categoryId: category.id, inStock: true, sort: "-popularity", pageSize: POOL, locale });
  const count = res.pagination?.total_count ?? res.data.length;
  const details = await Promise.all(res.data.map((p) => getProductBySlug(p.slug, locale).then((r) => r.data).catch(() => null)));

  const pool: TopRow[] = res.data.map((card, i) => {
    const full = details[i];
    const facts = full?.card_facts;
    const price = num(full?.price ?? card.price);
    return {
      product: { ...card, ...(full ? { slug: full.slug, name: full.name, primary_image_path: full.primary_image_path ?? card.primary_image_path } : {}) },
      brand: (card.brand_id && brandNames[card.brand_id]) || null,
      price,
      size: facts?.size || null,
      servings: facts?.servings ?? null,
      perServing: num(facts?.per_serving),
      per25: kind.protein ? num(facts?.per_25g_protein) : null,
    };
  });

  const rows = pool.slice(0, TOP_N);
  const metric = (r: TopRow) => (kind.protein ? r.per25 ?? null : r.perServing);
  const value = pool.filter((r) => metric(r) != null).sort((a, b) => metric(a)! - metric(b)!).slice(0, 5);
  const prices = pool.map((r) => r.price).filter((p): p is number => p != null);
  const facetPrices = (res.meta?.facets as { price_range?: { min?: string; max?: string } } | undefined)?.price_range;
  const lowest = (xs: (number | null)[]) => {
    const ok = xs.filter((x): x is number => x != null);
    return ok.length ? Math.min(...ok) : null;
  };
  const brands = Array.from(new Set(rows.map((r) => r.brand).filter((b): b is string => Boolean(b))));

  return {
    category,
    categories,
    count,
    rows,
    value,
    minPrice: num(facetPrices?.min) ?? (prices.length ? Math.min(...prices) : null),
    maxPrice: num(facetPrices?.max) ?? (prices.length ? Math.max(...prices) : null),
    cheapestServing: lowest(pool.map((r) => r.perServing)),
    cheapest25: lowest(pool.map((r) => r.per25)),
    brands,
  };
}
