import Link from "@/components/LocaleLink";
import { Layers } from "lucide-react";
import { getBrands, getCategories, searchProducts } from "@/lib/api";
import { brandCategoryPairs, brandCategoryPath } from "@/lib/brand-category";

const TITLE: Record<string, (brand: string) => string> = {
  uz: (b) => `${b}: shu turdagi boshqa mahsulotlar`,
  ru: (b) => `${b}: другие товары этого типа`,
  en: (b) => `More ${b} of this kind`,
};

async function loadPairs(brandId: string, categoryId: string, locale: string) {
  const [{ data: brands }, { data: categories }, res] = await Promise.all([
    getBrands(locale),
    getCategories(locale),
    searchProducts({ q: "", brandIds: [brandId], pageSize: 1, locale }),
  ]);
  const brand = brands.find((b) => b.id === brandId);
  if (!brand) return null;
  const byId = new Map(categories.map((c) => [c.id, c]));
  const chain = new Set<string>();
  for (let c = byId.get(categoryId); c && !chain.has(c.id); c = c.parent_id ? byId.get(c.parent_id) : undefined) chain.add(c.id);
  // nearest category first (most specific page), then its ancestors
  const order = [...chain];
  const pairs = brandCategoryPairs(res.meta.facets?.category, categories, res.pagination?.total_count ?? 0)
    .filter((p) => chain.has(p.category.id))
    .sort((a, b) => order.indexOf(a.category.id) - order.indexOf(b.category.id));
  return pairs.length ? { brand, pairs } : null;
}

/**
 * "Olimp: BCAA (8) · Aminokislotalar (12)": the brand x category pages (/brands/<brand>/<category>) this product
 * belongs to -- its own category and the ancestors that hold a pair page. Every product page links its pairs, so
 * crawlers reach them from thousands of URLs. Nothing renders when the brand has no pair for this product.
 */
export default async function BrandCategoryLinks({ brandId, categoryId, locale }: { brandId: string | null; categoryId: string | null; locale: string }) {
  if (!brandId || !categoryId) return null;
  // a bonus block: the product page never depends on it
  const data = await loadPairs(brandId, categoryId, locale).catch(() => null);
  if (!data) return null;
  const { brand, pairs } = data;
  const title = (TITLE[locale] ?? TITLE.uz)(brand.name);
  return (
    <nav className="mt-10" aria-label={title}>
      <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-ink">
        <Layers className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
        {title}
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {pairs.map((p) => (
          <Link key={p.category.id} href={brandCategoryPath(brand, p.category, locale)} className="nz-glass shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-primary hover:text-primary">
            {brand.name} {p.category.name} <span className="text-xs text-ink-soft">{p.count}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
