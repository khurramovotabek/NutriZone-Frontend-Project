import Link from "@/components/LocaleLink";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight, Tag } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { getBrands, getCategories, searchProducts, searchQueryString, type Brand, type Category } from "@/lib/api";
import CatalogFeed from "@/components/CatalogFeed";
import JsonLd from "@/components/JsonLd";
import { EmptyState, ErrorState } from "@/components/ui";
import { breadcrumbJsonLd, pageMetadata, paged, samePrefixPath } from "@/lib/seo";
import { brandPath, categoryPath, entitySlug, matchesParam } from "@/lib/entity-paths";
import { brandCategoryPairs, brandCategoryPath, brandCategoryPaths, isPairPage, MIN_PAIR, pairCopy } from "@/lib/brand-category";
import { absoluteUrl } from "@/lib/site-url";
import { localizedPath, type Locale } from "@/i18n/config";

export const revalidate = 3600;

interface Props {
  params: Promise<{ id: string; category: string }>;
  searchParams: Promise<{ page?: string }>;
}

const PAGE_SIZE = 24;

async function resolve(brandParam: string, categoryParam: string, locale: string): Promise<{ brand: Brand | null; category: Category | null; brands: Brand[]; categories: Category[] }> {
  const [{ data: brands }, { data: categories }] = await Promise.all([getBrands(locale), getCategories(locale)]);
  return {
    brand: brands.find((b) => matchesParam(b, brandParam)) ?? null,
    category: categories.find((c) => matchesParam(c, categoryParam)) ?? null,
    brands,
    categories,
  };
}

/** The pair's first page (popularity order) with its facets, plus the brand-wide facets for the sibling links. */
async function loadPair(brand: Brand, category: Category, page: number, locale: string) {
  const [pair, whole] = await Promise.all([
    searchProducts({ q: "", brandIds: [brand.id], categoryId: category.id, page, pageSize: PAGE_SIZE, sort: "-popularity", locale }),
    searchProducts({ q: "", brandIds: [brand.id], pageSize: 1, locale }),
  ]);
  return { pair, brandTotal: whole.pagination?.total_count ?? brand.product_count ?? 0, brandFacets: whole.meta.facets };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id, category: catParam } = await params;
  const page = Math.max(1, Number((await searchParams).page ?? "1") || 1);
  const locale = (await getLocale()) as Locale;
  const { brand, category } = await resolve(id, catParam, locale);
  if (!brand || !category) return {};
  const data = await loadPair(brand, category, 1, locale).catch(() => null);
  const total = data?.pair.pagination?.total_count ?? 0;
  const copy = pairCopy({ brand: brand.name, category: category.name, country: brand.country?.name ?? null, total, facets: data?.pair.meta.facets, top: data?.pair.data.slice(0, 3).map((p) => p.name) ?? [] }, locale);
  return pageMetadata({
    path: paged(brandCategoryPaths(brand, category), page),
    title: page > 1 ? `${copy.title} — ${page}` : copy.title,
    description: copy.description,
    image: data?.pair.data[0]?.primary_image_path ?? null,
    // a pair that is the whole brand, or too small, repeats the brand page: kept out of the index (and the sitemap)
    noindex: !data || !isPairPage(total, data.brandTotal),
  });
}

export default async function BrandCategoryPage({ params, searchParams }: Props) {
  const { id: brandParam, category: catParam } = await params;
  const page = Math.max(1, Number((await searchParams).page ?? "1") || 1);
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("catalog");
  const tBrands = await getTranslations("brands");
  const tNav = await getTranslations("navigation");

  const { brand, category, brands, categories } = await resolve(brandParam, catParam, locale);
  if (!brand || !category) notFound();
  const self = brandCategoryPath(brand, category, locale);
  const href = (p: number) => (p > 1 ? `${self}?page=${p}` : self);
  // one address per pair and language (old ids or another language's slugs move here for good)
  if (decodeURIComponent(brandParam) !== entitySlug(brand, locale) || decodeURIComponent(catParam) !== entitySlug(category, locale)) {
    permanentRedirect(await samePrefixPath(href(page)));
  }

  let data: Awaited<ReturnType<typeof loadPair>> | null = null;
  try {
    data = await loadPair(brand, category, page, locale);
  } catch {
    data = null;
  }
  const products = data?.pair.data ?? [];
  const total = data?.pair.pagination?.total_count ?? 0;
  const totalPages = data?.pair.pagination?.total_pages ?? 1;
  const facets = data?.pair.meta.facets;
  // the facets are page-independent; the best sellers come from page 1 only, so later pages name none
  const copy = pairCopy({ brand: brand.name, category: category.name, country: brand.country?.name ?? null, total, facets, top: page === 1 ? products.slice(0, 3).map((p) => p.name) : [] }, locale);

  // links that stay inside the pair graph: the brand's other pair pages, and other brands' pages for this category
  const siblings = data ? brandCategoryPairs(data.brandFacets?.category, categories, data.brandTotal).filter((p) => p.category.id !== category.id).slice(0, 12) : [];
  const brandById = new Map(brands.map((b) => [b.id, b]));
  const otherBrands = (facets?.brand ?? [])
    .filter((b) => b.id !== brand.id)
    .map((b) => ({ brand: brandById.get(b.id), count: b.count ?? 0 }))
    .filter((b): b is { brand: Brand; count: number } => Boolean(b.brand) && b.count >= MIN_PAIR && b.count < (b.brand?.product_count ?? Infinity))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  const url = absoluteUrl(localizedPath(self, locale));
  const structured = [
    breadcrumbJsonLd([{ name: tNav("home"), path: "/" }, { name: tBrands("title"), path: "/brands" }, { name: brand.name, path: brandPath(brand, locale) }, { name: category.name, path: self }], locale),
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: copy.h1,
      url,
      about: [{ "@type": "Brand", name: brand.name }, { "@type": "Thing", name: category.name }],
      isPartOf: { "@id": absoluteUrl("/#website") },
      ...(products.length ? { mainEntity: { "@type": "ItemList", numberOfItems: total, itemListElement: products.slice(0, 10).map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: absoluteUrl(localizedPath(`/products/${p.slug}`, locale)) })) } } : {}),
    },
    ...(page === 1 && total > 0 ? [{ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: locale, mainEntity: copy.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }] : []),
  ];

  const chip = "nz-glass shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-primary hover:text-primary";

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:py-10">
      <JsonLd data={structured} />
      <nav aria-label={t("breadcrumbLabel")} className="mb-4 flex flex-wrap items-center gap-1.5 text-sm text-ink-soft sm:mb-6">
        <Link href="/" className="transition-colors hover:text-primary">{tNav("home")}</Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        <Link href="/brands" className="transition-colors hover:text-primary">{tBrands("title")}</Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        <Link href={brandPath(brand, locale)} className="transition-colors hover:text-primary">{brand.name}</Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        <span className="truncate font-medium text-ink">{category.name}</span>
      </nav>

      <section className="nz-glass-strong rounded-3xl p-5 sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{copy.h1}</h1>
        {total > 0 && <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-[15px]">{copy.intro}</p>}
        {total > 0 && (
          <dl className="mt-4 flex flex-wrap gap-2">
            {copy.stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-border/70 bg-surface/55 px-3 py-2 text-sm">
                <dt className="text-xs text-ink-soft">{s.label}</dt>
                <dd className="font-semibold text-ink">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
          <Link href={brandPath(brand, locale)} className="text-primary hover:underline">{copy.allOfBrand}</Link>
          <Link href={categoryPath(category, locale)} className="text-primary hover:underline">{copy.allOfCategory}</Link>
        </div>
      </section>

      <div className="mt-6">
        {!data && <ErrorState message={t("error")} />}
        {data && products.length === 0 && <EmptyState icon={<Tag className="h-16 w-16" strokeWidth={1.25} aria-hidden="true" />} title={t("noProductsForBrand")} />}
        {data && products.length > 0 && (
          <CatalogFeed
            initial={products}
            view="grid"
            query={searchQueryString({ q: "", brandIds: [brand.id], categoryId: category.id, pageSize: PAGE_SIZE, sort: "-popularity", locale })}
            page={page}
            totalPages={totalPages}
            totalCount={total}
            pageSize={PAGE_SIZE}
            hrefs={Array.from({ length: totalPages }, (_, i) => href(i + 1))}
            brandNames={{ [brand.id]: brand.name }}
            label={t("paginationLabel")}
          />
        )}
      </div>

      {page === 1 && total > 0 && (
        <section className="mt-12" aria-labelledby="pair-faq">
          <h2 id="pair-faq" className="text-xl font-bold tracking-tight text-ink">{copy.faqTitle}</h2>
          <div className="mt-4 space-y-2">
            {copy.faq.map((f) => (
              <details key={f.q} className="nz-glass group rounded-2xl p-4">
                <summary className="cursor-pointer list-none font-semibold text-ink [&::-webkit-details-marker]:hidden">{f.q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {f.a}
                  {f.link && <> <Link href={f.link.href} className="font-semibold text-primary hover:underline">{f.link.label}</Link></>}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}

      {siblings.length > 0 && (
        <section className="mt-12" aria-labelledby="pair-siblings">
          <h2 id="pair-siblings" className="text-lg font-bold tracking-tight text-ink">{copy.moreFromBrand}</h2>
          <nav className="mt-3 flex flex-wrap gap-2">
            {siblings.map((s) => (
              <Link key={s.category.id} href={brandCategoryPath(brand, s.category, locale)} className={chip}>
                {s.category.name} <span className="text-xs text-ink-soft">{s.count}</span>
              </Link>
            ))}
          </nav>
        </section>
      )}

      {otherBrands.length > 0 && (
        <section className="mt-10" aria-labelledby="pair-brands">
          <h2 id="pair-brands" className="text-lg font-bold tracking-tight text-ink">{copy.otherBrands}</h2>
          <nav className="mt-3 flex flex-wrap gap-2">
            {otherBrands.map((b) => (
              <Link key={b.brand.id} href={brandCategoryPath(b.brand, category, locale)} className={chip}>
                {b.brand.name} <span className="text-xs text-ink-soft">{b.count}</span>
              </Link>
            ))}
          </nav>
        </section>
      )}
    </div>
  );
}
