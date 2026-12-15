import type { MetadataRoute } from "next";
import { getBlogPosts, getBrands, getCategories, searchProducts } from "@/lib/api";
import { getStores } from "@/lib/store-api";
import { getGuides } from "@/lib/guides-api";
import { productPaths, sitemapAlternates, sitemapUrl, UZ_CYRILLIC_PATH, type LocalePaths } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site-url";
import { SUPPORTED_LOCALES } from "@/i18n/config";
import { brandPath, categoryPath, entityPaths } from "@/lib/entity-paths";
import { TOP_KINDS, topHref } from "@/lib/top-lists";
import { CITIES, cityHref } from "@/lib/city-pages";
import { brandCategoryPairs, brandCategoryPaths, MIN_PAIR } from "@/lib/brand-category";
import type { Brand, Category } from "@/lib/api";

type Entry = MetadataRoute.Sitemap[number];

/** One entry per language (/x, /ru/x, /en/x), each listing all three as hreflang alternates. */
function localized(path: LocalePaths, rest: Omit<Entry, "url" | "alternates"> = {}): MetadataRoute.Sitemap {
  const alternates = sitemapAlternates(path);
  return SUPPORTED_LOCALES.map((l) => ({ url: sitemapUrl(path, l), alternates, ...rest }));
}

/** `localized` plus an Uzbek Cyrillic twin (/oz/...): four entries, each naming all four as hreflang alternates. */
function withCyrillic(path: string, cyrillicPath: string, rest: Omit<Entry, "url" | "alternates"> = {}): MetadataRoute.Sitemap {
  const alternates = { languages: { ...sitemapAlternates(path).languages, "uz-Cyrl": absoluteUrl(cyrillicPath) } };
  return [...SUPPORTED_LOCALES.map((l) => ({ url: sitemapUrl(path, l), alternates, ...rest })), { url: absoluteUrl(cyrillicPath), alternates, ...rest }];
}

// Rebuilt at most hourly (never only at build time -- new products must appear without a redeploy).
export const revalidate = 3600;


async function safely<T>(load: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await load();
  } catch {
    return fallback; // the backend being briefly unavailable must never break the sitemap
  }
}

async function productEntries(): Promise<MetadataRoute.Sitemap> {
  const out: MetadataRoute.Sitemap = [];
  let totalPages = 1;
  for (let page = 1; page <= totalPages; page++) {
    const load = () => searchProducts({ page, pageSize: 100, sort: "-created_at" });
    // Retry once: catalog search can briefly rate-limit sitemap generation.
    const res = (await safely(load, null)) ?? (await new Promise((r) => setTimeout(r, 1500)).then(() => safely(load, null)));
    if (!res) break;
    totalPages = Math.max(totalPages, res.pagination?.total_pages ?? 1);
    for (const p of res.data) {
      // the product photo rides along as an image-sitemap entry, so Google Images finds it with its page; lastmod is the
      // last change to its texts, photos, sizes or price (updated_at), so a re-priced or re-photographed page is re-read
      out.push(...localized(productPaths(p), { lastModified: p.updated_at || p.created_at ? new Date(p.updated_at ?? p.created_at) : undefined, changeFrequency: "daily", priority: 0.8, ...(p.primary_image_path ? { images: [p.primary_image_path] } : {}) }));
    }
  }
  return out;
}

async function blogEntries(): Promise<MetadataRoute.Sitemap> {
  const first = await safely(() => getBlogPosts(50, 1), null);
  if (!first) return [];
  const posts = [...first.data];
  const totalPages = Math.max(1, first.pagination?.total_pages ?? 1);
  // The backend caps page_size at 50; walk every page so older articles remain discoverable from the sitemap.
  for (let page = 2; page <= totalPages; page++) {
    const result = await safely(() => getBlogPosts(50, page), null);
    if (!result) break;
    posts.push(...result.data);
  }
  return posts.flatMap((p) => localized(`/blog/${p.slug}`, {
    lastModified: p.updated_at || p.published_at ? new Date(p.updated_at ?? p.published_at!) : undefined,
    changeFrequency: "monthly",
    priority: 0.5,
  }));
}

/** Brand x category pages (/brands/<brand>/<category>): one facet read per brand big enough to have a pair. */
async function pairEntries(brands: Brand[], categories: Category[]): Promise<MetadataRoute.Sitemap> {
  const out: MetadataRoute.Sitemap = [];
  const candidates = brands.filter((b) => (b.product_count ?? 0) > MIN_PAIR);
  // a few at a time: the facet reads share the backend with live shoppers
  for (let i = 0; i < candidates.length; i += 4) {
    const batch = await Promise.all(candidates.slice(i, i + 4).map((b) => safely(() => searchProducts({ q: "", brandIds: [b.id], pageSize: 1 }).then((r) => ({ b, r })), null)));
    for (const hit of batch) {
      if (!hit) continue;
      const total = hit.r.pagination?.total_count ?? 0;
      for (const p of brandCategoryPairs(hit.r.meta.facets?.category, categories, total)) {
        out.push(...localized(brandCategoryPaths(hit.b, p.category), { changeFrequency: "weekly", priority: 0.6 }));
      }
    }
  }
  return out;
}

/** Ids of categories that hold published products directly (search facets), or null when unknown. */
async function filledCategoryIds(): Promise<string[] | null> {
  const res = await safely(() => searchProducts({ page: 1, pageSize: 1 }), null);
  const facet = (res?.meta?.facets as { category?: { id: string; count: number }[] } | undefined)?.category;
  return facet ? facet.filter((f) => f.count > 0).map((f) => f.id) : null;
}

async function allSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    ...localized("/", { lastModified: now, changeFrequency: "daily", priority: 1 }),
    ...localized("/products", { lastModified: now, changeFrequency: "daily", priority: 0.9 }),
    ...localized("/stores", { changeFrequency: "weekly", priority: 0.8 }),
    ...localized("/brands", { changeFrequency: "weekly", priority: 0.7 }),
    ...localized("/loyalty", { changeFrequency: "monthly", priority: 0.6 }),
    ...localized("/blog", { changeFrequency: "weekly", priority: 0.6 }),
    ...localized("/guides", { changeFrequency: "weekly", priority: 0.8 }),
    ...[undefined, ...TOP_KINDS.map((k) => k.slug)].flatMap((slug) => withCyrillic(topHref("uz", slug), topHref("oz", slug), { lastModified: now, changeFrequency: "daily", priority: 0.8 })),
    ...[undefined, ...CITIES.map((c) => c.slug)].flatMap((slug) => localized(cityHref(slug), { lastModified: now, changeFrequency: "daily", priority: 0.8 })),
    ...localized("/about", { changeFrequency: "monthly", priority: 0.4 }),
    ...localized("/delivery", { changeFrequency: "monthly", priority: 0.6 }),
    ...localized("/app", { changeFrequency: "monthly", priority: 0.6 }),
    ...localized("/contact", { changeFrequency: "monthly", priority: 0.4 }),
    ...localized("/privacy", { changeFrequency: "yearly", priority: 0.2 }),
    ...localized("/terms", { changeFrequency: "yearly", priority: 0.2 }),
    // Uzbek Cyrillic: one page, alternates shared with the home page
    { url: absoluteUrl(UZ_CYRILLIC_PATH), alternates: sitemapAlternates("/"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
  ];

  const [products, allCategories, brands, stores, blogPosts, guides, filled] = await Promise.all([
    productEntries(),
    safely(() => getCategories().then((r) => r.data), []),
    safely(() => getBrands().then((r) => r.data), []),
    safely(() => getStores().then((r) => r.results), []),
    blogEntries(),
    safely(() => getGuides("uz"), []),
    filledCategoryIds(),
  ]);
  // empty categories are noindex (categories/[id]/page.tsx), so they stay out of the sitemap too; a parent counts as
  // filled when any category below it has products. No facet data (backend hiccup) -> list them all, as before.
  const byId = new Map(allCategories.map((c) => [c.id, c]));
  const keep = new Set<string>();
  for (const id of filled ?? []) {
    for (let c = byId.get(id), n = 0; c && !keep.has(c.id) && n < 10; c = c.parent_id ? byId.get(c.parent_id) : undefined, n++) keep.add(c.id);
  }
  const categories = filled ? allCategories.filter((c) => keep.has(c.id)) : allCategories;

  return [
    ...staticPages,
    ...products,
    ...categories.flatMap((c) => localized(entityPaths(categoryPath, c), { changeFrequency: "weekly", priority: 0.8 })),
    ...brands.filter((b) => b.product_count !== 0).flatMap((b) => localized(entityPaths(brandPath, b), { changeFrequency: "weekly", priority: 0.7 })),
    ...(await pairEntries(brands, allCategories)),
    ...stores.flatMap((s) => localized(`/store/${s.slug}`, { changeFrequency: "weekly", priority: 0.7 })),
    ...guides.flatMap((g) => localized(`/guides/${g.slug}`, { lastModified: new Date(g.updated_at), changeFrequency: "monthly", priority: 0.7 })),
    ...blogPosts,
  ];
}

/**
 * One /sitemap.xml -- the URL robots.txt, Google Search Console and Bing already know. generateSitemaps() would move it
 * to /sitemap/0.xml and leave /sitemap.xml a 404; split only when the site nears Google's 50 000-URL limit (~5 600 now).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return allSitemapEntries();
}
