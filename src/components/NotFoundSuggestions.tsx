"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "@/components/LocaleLink";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Search, Sparkles, TrendingUp } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import type { ProductCard as ProductCardData } from "@/lib/api";
import { getBrandNameMapClient, getPopularSearchesClient, searchProductsClient } from "@/lib/catalog-client";

/** Route words that say where the link pointed, not what the shopper wanted. */
const ROUTE_WORDS = new Set(["ru", "en", "oz", "products", "product", "categories", "category", "brands", "brand", "blog", "guides", "store", "stores", "top", "sport-ozuqalari", "p", "c", "b", "index", "html", "php"]);

/**
 * The words of a broken link ("/products/olimp-whey-protein-complex-100-2-27kg") as a search: a renamed or
 * removed product still has look-alikes in the shop, so the 404 offers them instead of a dead end.
 */
export function queryFromPath(pathname: string): string {
  let raw = pathname;
  try {
    raw = decodeURIComponent(pathname);
  } catch {
    // a malformed escape: use the path as it is
  }
  const segments = raw.split("/").filter((s) => s && !ROUTE_WORDS.has(s.toLowerCase()));
  const last = segments[segments.length - 1] ?? "";
  return last
    .replace(/\.[a-z]{2,4}$/i, "")
    .split(/[-_+.\s]+/)
    .filter((w) => /\p{L}/u.test(w) || /^\d{1,4}$/.test(w)) // drop ids and hashes, keep sizes like "500"
    .filter((w) => !/^[0-9a-f]{8,}$/i.test(w))
    .slice(0, 6)
    .join(" ");
}

export default function NotFoundSuggestions() {
  const t = useTranslations("common");
  const tSearch = useTranslations("search");
  const locale = useLocale();
  const pathname = usePathname() ?? "/";
  const guess = useMemo(() => queryFromPath(pathname), [pathname]);
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [brands, setBrands] = useState<Record<string, string>>({});
  const [popular, setPopular] = useState<string[]>([]);

  useEffect(() => {
    let alive = true;
    getPopularSearchesClient(8).then((r) => alive && setPopular(r.data)).catch(() => {});
    if (guess.replace(/\d/g, "").trim().length >= 3) {
      searchProductsClient({ q: guess, pageSize: 4, locale })
        .then((r) => alive && setProducts(r.data.slice(0, 4)))
        .catch(() => {});
      getBrandNameMapClient().then((m) => alive && setBrands(m)).catch(() => {});
    }
    return () => {
      alive = false;
    };
  }, [guess, locale]);

  return (
    <div className="w-full">
      <form action="/products" method="get" role="search" className="nz-liquid mx-auto mt-8 flex w-full max-w-lg items-center gap-2 rounded-2xl p-1.5 pl-4">
        <Search className="h-5 w-5 shrink-0 text-ink-muted" strokeWidth={2} aria-hidden="true" />
        <input
          type="search"
          name="q"
          defaultValue={guess}
          placeholder={tSearch("searchLabel")}
          aria-label={tSearch("searchLabel")}
          enterKeyHint="search"
          className="min-w-0 flex-1 bg-transparent py-2 text-base text-ink outline-none placeholder:text-ink-soft"
        />
        <button type="submit" className="nz-cta shrink-0 rounded-xl px-4 py-2 text-sm font-semibold">
          {tSearch("openSearch")}
        </button>
      </form>

      {popular.length > 0 && (
        <div className="mx-auto mt-5 max-w-lg">
          <p className="mb-2 flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">
            <TrendingUp className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            {tSearch("popularHeading")}
          </p>
          <ul className="flex flex-wrap justify-center gap-2">
            {popular.map((term) => (
              <li key={term}>
                <Link href={`/products?q=${encodeURIComponent(term)}`} className="nz-liquid nz-liquid-tile inline-flex min-h-9 items-center rounded-full px-3.5 text-sm font-medium text-ink transition-colors hover:text-primary">
                  {term}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {products.length > 0 && (
        <section className="mt-12 text-left" aria-labelledby="nz-404-suggest">
          <h2 id="nz-404-suggest" className="mb-4 flex items-center justify-center gap-2 text-center text-lg font-bold text-ink">
            <Sparkles className="h-5 w-5 text-primary" strokeWidth={2} aria-hidden="true" />
            {t("notFoundSuggestions")}
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {products.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} brandName={brands[p.brand_id ?? ""] ?? null} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
