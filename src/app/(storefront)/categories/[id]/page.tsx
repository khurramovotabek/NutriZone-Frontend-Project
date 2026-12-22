import Link from "@/components/LocaleLink";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { BookOpen, ChevronRight, Package, Percent, SlidersHorizontal, Trophy, X } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { getBlogPosts, getBrandNameMap, getBrands, getCategories, getCategoryDescription, searchProducts, searchQueryString } from "@/lib/api";
import { guidesFor } from "@/lib/category-guides";
import { categoryFaq } from "@/lib/category-faq";
import ProductFaq from "@/components/pdp/ProductFaq";
import { categoryHeading, categoryTitleName } from "@/lib/category-keywords";
import { TOP_COPY, fill, topKindForCategory } from "@/lib/top-lists";
import MediaImage from "@/components/MediaImage";
import CatalogFeed from "@/components/CatalogFeed";
import { EmptyState, ErrorState } from "@/components/ui";
import { getBrand } from "@/lib/brand";
import { pageMetadata, paged, samePrefixPath } from "@/lib/seo";
import { categoryPath, entityPaths, entitySlug, matchesParam } from "@/lib/entity-paths";
import { localizedPath } from "@/i18n/config";
import { absoluteUrl } from "@/lib/site-url";
import type { Locale } from "@/i18n/config";
import { breadcrumbJsonLd, clip } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { brandCategoryPath, isPairPage } from "@/lib/brand-category";
import { GOAL_CODES, catalogHref, parseCatalogParams } from "@/lib/catalog-params";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}

/**
 * Same real-data-only pattern as the Brand Detail page (see its own
 * docstring): `GET /categories` has no `/categories/{id}` detail
 * route or product count of its own, so this resolves the category's
 * name/image from that same list, and its real product count from
 * the catalogue search (same products and count as `GET /products?filter[category_id]=`, best sellers first).
 */
async function resolveCategory(param: string) {
  const { data: categories } = await getCategories(await getLocale());
  return { category: categories.find((c) => matchesParam(c, param)) ?? null, allCategories: categories };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id: param } = await params;
  const page = Number((await searchParams).page ?? "1") || 1;
  const locale = await getLocale();
  const [{ category }, t, { name: brand }] = await Promise.all([resolveCategory(param), getTranslations("seo"), getBrand()]);
  if (!category) return { title: (await getTranslations("meta"))("category") };
  const about = await getCategoryDescription(category.id, locale);
  const description = about ? clip(about.split(/\n\s*\n/)[0], 160) : t("categoryDescription", { name: category.name, brand });
  // an empty category (nothing published in it or below it) is a thin page: keep it out of the index until it fills
  const empty = await searchProducts({ q: "", categoryId: category.id, page: 1, pageSize: 1, locale })
    .then((r) => (r.pagination?.total_count ?? 0) === 0)
    .catch(() => false);
  return pageMetadata({ path: paged(entityPaths(categoryPath, category), page), title: `${t("categoryTitle", { name: categoryTitleName(category, locale) })}${page > 1 ? ` — ${t("pageSuffix", { page })}` : ""}`, description, image: category.image_url, noindex: empty });
}

const PAGE_SIZE = 24;

export default async function CategoryDetailPage({ params, searchParams }: Props) {
  const { id: param } = await params;
  const { page: pageParam } = await searchParams;
  const page = Number(pageParam ?? "1") || 1;
  const t = await getTranslations("catalog");
  const tNav = await getTranslations("navigation");

  const { category, allCategories } = await resolveCategory(param);
  if (!category) notFound();
  // one address per category and language: the old /categories/<uuid> links and another language's slug move here for good
  if (decodeURIComponent(param) !== entitySlug(category)) permanentRedirect(await samePrefixPath(`${categoryPath(category)}${page > 1 ? `?page=${page}` : ""}`));
  const id = category.id;
  const about = await getCategoryDescription(id, await getLocale());
  const aboutParagraphs = about.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const guideSlugs = guidesFor(category, allCategories);
  const guides = guideSlugs.length
    ? await getBlogPosts(50, 1, undefined, await getLocale())
        .then((r) => guideSlugs.map((slug) => r.data.find((p) => p.slug === slug)).filter((p) => p !== undefined))
        .catch(() => [])
    : [];

  let products: Awaited<ReturnType<typeof searchProducts>>["data"] = [];
  let brandNames: Record<string, string> = {};
  let totalCount = 0;
  let totalPages = 1;
  let facets: Awaited<ReturnType<typeof searchProducts>>["meta"]["facets"];
  let loadError = false;
  try {
    const [result, brandMap] = await Promise.all([searchProducts({ q: "", categoryId: id, page, pageSize: PAGE_SIZE, sort: "-popularity", locale: await getLocale() }), getBrandNameMap()]);
    products = result.data;
    brandNames = brandMap;
    totalCount = result.pagination?.total_count ?? 0;
    totalPages = result.pagination?.total_pages ?? 1;
    facets = result.meta.facets;
  } catch {
    loadError = true;
  }

  // The category's place in the tree: its ancestors (breadcrumb), its own sub-sections, and its siblings.
  const byId = new Map(allCategories.map((c) => [c.id, c]));
  const ancestors: typeof allCategories = [];
  for (let p = category.parent_id ? byId.get(category.parent_id) : undefined; p && ancestors.length < 5; p = p.parent_id ? byId.get(p.parent_id) : undefined) ancestors.unshift(p);
  const subCategories = allCategories.filter((c) => c.parent_id === id).sort((a, b) => a.sort_order - b.sort_order);
  const otherCategories = allCategories.filter((c) => c.id !== id && c.parent_id === category.parent_id).sort((a, b) => a.sort_order - b.sort_order).slice(0, 12);
  const pageLocale = (await getLocale()) as Locale;
  // the "best X -- top 10" ranking for this category or its nearest ancestor (/top/<kind>)
  const topList = topKindForCategory([category, ...ancestors.slice().reverse()].map((c) => c.slugs?.uz ?? c.slug ?? ""));
  const tGoals = await getTranslations("home.goals");
  // One tap from a big category into the full catalogue filter, already narrowed to this category: its best-stocked brands,
  // the training goals its products serve, and its current deals (counts from this category's own facets).
  const inCategory = parseCatalogParams({ category: id });
  const topBrands = [...(facets?.brand ?? [])].sort((a, b) => (b.count ?? 0) - (a.count ?? 0)).slice(0, 10);
  const goals = GOAL_CODES.map((g) => ({ code: g, count: facets?.goal?.find((x) => x.id === g)?.count ?? 0 })).filter((g) => g.count > 0);
  const onSale = facets?.on_sale_count ?? 0;
  // brands with their own page for this category (/brands/<brand>/<category>): crawlable links, not filter URLs
  const brandList = topBrands.length ? await getBrands(pageLocale).then((r) => r.data).catch(() => []) : [];
  const pairBrands = (facets?.brand ?? [])
    .map((b) => ({ brand: brandList.find((x) => x.id === b.id), count: b.count ?? 0 }))
    .filter((b): b is { brand: (typeof brandList)[number]; count: number } => Boolean(b.brand) && isPairPage(b.count, b.brand?.product_count ?? 0))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);
  // "<Category>: savollar" -- price range, brands, best sellers, deals, all from the in-stock catalogue (page 1 only).
  const faqView = page === 1 && !loadError && totalCount > 0
    ? await (async () => {
        const base = { q: "", categoryId: id, inStock: true, locale: pageLocale } as const;
        const [cheap, dear, popular] = await Promise.all([
          searchProducts({ ...base, sort: "price", pageSize: 24 }),
          searchProducts({ ...base, sort: "-price", pageSize: 1 }),
          searchProducts({ ...base, sort: "-popularity", pageSize: 5 }),
        ]).catch(() => [null, null, null] as const);
        if (!cheap || !dear || !popular) return null;
        const low = (p: (typeof cheap.data)[number]) => Number(p.price_from ?? p.price) || Infinity;
        const cheapest = [...cheap.data].sort((a, b) => low(a) - low(b))[0];
        return categoryFaq({
          heading: categoryHeading(category, pageLocale),
          inStock: cheap.pagination?.total_count ?? 0,
          minPrice: cheapest && Number.isFinite(low(cheapest)) ? low(cheapest) : null,
          maxPrice: Number(dear.data[0]?.price) || null,
          cheapest: cheapest?.name ?? null,
          popular: popular.data.map((p) => p.name),
          brands: topBrands.map((b) => b.name ?? "").filter(Boolean),
          onSale,
          topHref: topList ? `/top/${topList.slug}` : null,
          saleHref: onSale > 0 ? catalogHref(inCategory, { sale: true, sort: "-discount" }) : null,
        }, pageLocale);
      })()
    : null;
  const showQuickFilters = !loadError && totalCount > PAGE_SIZE && (topBrands.length > 1 || goals.length > 0 || onSale > 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:py-10">
      <JsonLd data={[
        breadcrumbJsonLd([{ name: tNav("home"), path: "/" }, { name: t("title"), path: "/products" }, ...ancestors.map((a) => ({ name: a.name, path: categoryPath(a) })), { name: category.name, path: categoryPath(category) }], pageLocale),
        {
          "@context": "https://schema.org", "@type": "CollectionPage", name: categoryHeading(category, pageLocale), url: absoluteUrl(localizedPath(categoryPath(category), pageLocale)), isPartOf: { "@id": absoluteUrl("/#website") },
          ...(products.length ? { mainEntity: { "@type": "ItemList", numberOfItems: totalCount, itemListElement: products.slice(0, 10).map((p, i) => ({ "@type": "ListItem", position: (page - 1) * PAGE_SIZE + i + 1, name: p.name, url: absoluteUrl(localizedPath(`/products/${p.slugs?.[pageLocale] ?? p.slug}`, pageLocale)) })) } } : {}),
        },
      ]} />
      <nav aria-label={t("breadcrumbLabel")} className="mb-4 flex flex-wrap items-center gap-1.5 text-sm text-ink-soft sm:mb-6">
        <Link href="/" className="transition-colors hover:text-primary">
          {tNav("home")}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        <Link href="/products" className="transition-colors hover:text-primary">
          {t("title")}
        </Link>
        {ancestors.map((a) => (
          <span key={a.id} className="contents">
            <ChevronRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <Link href={categoryPath(a)} className="truncate transition-colors hover:text-primary">{a.name}</Link>
          </span>
        ))}
        <ChevronRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span className="truncate font-medium text-ink">{category.name}</span>
      </nav>

      {/* Category hero -- name, image, count and (when written in the dashboard) the category's own description. On a phone it is a compact row (image beside the name, three lines of text) so the products start on the first screen. */}
      <div className="nz-glass-strong grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 rounded-3xl p-4 sm:flex sm:flex-col sm:items-center sm:gap-4 sm:px-10 sm:py-10 sm:text-center">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-surface-2 sm:h-24 sm:w-24">
          <MediaImage src={category.image_url} alt="" fit="cover" fallbackIcon={<Package className="h-10 w-10 text-ink-soft" strokeWidth={1.25} aria-hidden="true" />} />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink sm:text-3xl">{categoryHeading(category, pageLocale)}</h1>
          {!loadError && <p className="mt-0.5 text-sm text-ink-muted sm:mt-1.5">{t("resultCount", { count: totalCount })}</p>}
          {topList && (
            <Link href={`/top/${topList.slug}`} className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
              <Trophy className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              {fill(TOP_COPY[pageLocale].listName, { noun: topList.noun[pageLocale], n: 10 })}
            </Link>
          )}
        </div>
        {aboutParagraphs.length > 0 && (
          <details className="group col-span-2 w-full max-w-3xl text-left">
            <summary className="list-none [&::-webkit-details-marker]:hidden">
              <span className="sr-only">{t("aboutCategory", { name: category.name })}</span>
              <p className="line-clamp-3 text-sm leading-relaxed text-ink-muted group-open:line-clamp-none sm:line-clamp-none sm:text-[15px]">{aboutParagraphs[0]}</p>
              {(aboutParagraphs.length > 1 || aboutParagraphs[0].length > 160) && (
                <span className={`mt-2 inline-block cursor-pointer text-sm font-semibold text-primary hover:underline ${aboutParagraphs.length === 1 ? "sm:hidden" : ""}`}>
                  <span className="group-open:hidden">{t("readMore")}</span>
                  <span className="hidden group-open:inline">{t("showLess")}</span>
                </span>
              )}
            </summary>
            {aboutParagraphs.slice(1).map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                {paragraph}
              </p>
            ))}
          </details>
        )}
      </div>

      {/* Active-filter chip + escape hatch into the full Catalog filter sidebar (brand/price/availability combined with this same category) -- reuses the existing `/products?category=` capability rather than duplicating CatalogFilterPanel here. */}
      <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-6">
        <Link href="/products" className="flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary-soft px-3 py-1 text-xs font-medium text-primary transition-colors hover:brightness-95">
          {t("filterCategory")}: {category.name} <X className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
        </Link>
        <Link
          href={`/products?category=${id}`}
          className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-primary/40 hover:text-primary"
        >
          <SlidersHorizontal className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
          {t("refineFilters")}
        </Link>
      </div>

      {subCategories.length > 0 && (
        <nav aria-label={category.name} className="scrollbar-none -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {subCategories.map((c) => (
            <Link key={c.id} href={categoryPath(c)} className="nz-glass shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-primary hover:text-primary">
              {c.name}
            </Link>
          ))}
        </nav>
      )}

      {showQuickFilters && (
        <div className="mt-4 space-y-2">
          {(goals.length > 0 || onSale > 0) && (
            <nav aria-label={tGoals("chip")} className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
              {onSale > 0 && (
                <Link href={catalogHref(inCategory, { sale: true, sort: "-discount" })} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-rose-600/12 px-3.5 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-600 hover:text-white dark:text-rose-400">
                  <Percent className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                  {t("onSaleCount", { count: onSale })}
                </Link>
              )}
              {goals.map(({ code, count }) => (
                <Link key={code} href={catalogHref(inCategory, { goals: [code] })} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-surface/60 px-3.5 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:border-primary/50 hover:text-ink">
                  <span aria-hidden="true">{tGoals(`${code}.emoji`)}</span>
                  {tGoals(`${code}.title`)}
                  <span className="rounded-full bg-surface-2 px-1.5 text-[10px]">{count}</span>
                </Link>
              ))}
            </nav>
          )}
          {topBrands.length > 1 && (
            <nav aria-label={t("filterBrand")} className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
              {topBrands.map((b) => (
                <Link key={b.id} href={catalogHref(inCategory, { brands: [b.id] })} className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-primary/40 hover:text-primary">
                  {b.name}
                  <span className="text-[10px] text-ink-soft">{b.count}</span>
                </Link>
              ))}
            </nav>
          )}
        </div>
      )}

      <div className="mt-6">
        {loadError && <ErrorState message={t("error")} />}

        {!loadError && products.length === 0 && (
          <EmptyState icon={<Package className="h-16 w-16" strokeWidth={1.25} aria-hidden="true" />} title={t("noProductsForCategory")} />
        )}

        {!loadError && products.length > 0 && (
          <>
            <CatalogFeed
              initial={products}
              view="grid"
              query={searchQueryString({ q: "", categoryId: id, pageSize: PAGE_SIZE, sort: "-popularity", locale: pageLocale })}
              page={page}
              totalPages={totalPages}
              totalCount={totalCount}
              pageSize={PAGE_SIZE}
              hrefs={Array.from({ length: totalPages }, (_, i) => (i > 0 ? `${categoryPath(category)}?page=${i + 1}` : categoryPath(category)))}
              brandNames={brandNames}
              label={t("paginationLabel")}
            />
          </>
        )}
      </div>

      {pairBrands.length > 0 && (
        <section className="mt-12" aria-labelledby="category-brands">
          <h2 id="category-brands" className="text-lg font-bold tracking-tight text-ink">
            {({ uz: `${category.name}: brendlar bo'yicha`, ru: `${category.name}: по брендам`, en: `${category.name} by brand` } as Record<string, string>)[pageLocale]}
          </h2>
          <nav className="mt-3 flex flex-wrap gap-2">
            {pairBrands.map((b) => (
              <Link key={b.brand.id} href={brandCategoryPath(b.brand, category, pageLocale)} className="nz-glass shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-primary hover:text-primary">
                {b.brand.name} <span className="text-xs text-ink-soft">{b.count}</span>
              </Link>
            ))}
          </nav>
        </section>
      )}

      {guides.length > 0 && (
        <section className="mt-12" aria-labelledby="category-guides">
          <h2 id="category-guides" className="text-xl font-semibold tracking-tight text-ink">{t("guidesTitle")}</h2>
          <p className="mt-1 text-sm text-ink-muted">{t("guidesSubtitle")}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {guides.map((g) => (
              <Link key={g.slug} href={`/blog/${g.slug}`} className="nz-glass group flex gap-3 rounded-2xl p-4 transition-colors hover:border-primary/50">
                <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  <span className="line-clamp-2 text-sm font-semibold text-ink group-hover:text-primary">{g.title}</span>
                  {g.excerpt && <span className="mt-1 line-clamp-2 block text-xs text-ink-muted">{g.excerpt}</span>}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {faqView && <ProductFaq view={faqView} locale={pageLocale} />}

      {otherCategories.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-semibold tracking-tight text-ink">{t("otherCategories")}</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {otherCategories.map((c) => (
              <Link key={c.id} href={categoryPath(c)} className="nz-glass nz-glass-interactive group flex flex-col items-center justify-center gap-3 rounded-2xl p-5 text-center">
                <div className="relative h-11 w-11 overflow-hidden rounded-xl bg-surface-2">
                  <MediaImage src={c.image_url} alt="" fit="cover" fallbackIcon={<Package className="h-5 w-5 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />} />
                </div>
                <span className="text-sm font-medium text-ink">{c.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
