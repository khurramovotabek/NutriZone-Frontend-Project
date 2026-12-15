import type { Metadata } from "next";
import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { DEFAULT_LOCALE, LOCALE_HEADER, SUPPORTED_LOCALES, localizedPath, type Locale } from "@/i18n/config";
import { absoluteUrl } from "@/lib/site-url";
import { getBrand } from "@/lib/brand";

/**
 * Search-engine plumbing shared by every public page: one URL per language (src/i18n/config.ts), the
 * canonical + hreflang alternates that tie them together, and Open Graph tags that point at the same URL.
 */

/** The generated brand card (src/app/og-image/route.tsx) for pages without their own photo. */
export const DEFAULT_OG_IMAGE = "/og-image";

export const OG_LOCALE: Record<Locale, string> = { uz: "uz_UZ", ru: "ru_RU", en: "en_US" };

/** A page's unprefixed path per language: the same path everywhere, or a per-language map
 *  (a product has its own slug in each language -- /products/…-kapsula, /ru/products/…-kapsul). */
export type LocalePaths = string | Partial<Record<Locale, string>>;

function pathFor(paths: LocalePaths, l: Locale): string {
  if (typeof paths === "string") return paths;
  return paths[l] ?? paths[DEFAULT_LOCALE] ?? Object.values(paths).find(Boolean) ?? "/";
}

/** Per-language product paths from the API's `slugs` map (falls back to the one slug the response has). */
export function productPaths(product: { slug: string; slugs?: Partial<Record<string, string>> }): LocalePaths {
  const out: Partial<Record<Locale, string>> = {};
  for (const l of SUPPORTED_LOCALES) out[l] = `/products/${product.slugs?.[l] || product.slugs?.[DEFAULT_LOCALE] || product.slug}`;
  return out;
}

/** The shop in Uzbek Cyrillic (src/app/(storefront)/oz) -- hreflang `uz-Cyrl` of the home page. */
export const UZ_CYRILLIC_PATH = "/oz";

/** canonical = this page in the current language; alternates = the same page in every language (+ x-default = Uzbek). */
export function languageAlternates(paths: LocalePaths, locale: Locale): NonNullable<Metadata["alternates"]> {
  const languages: Record<string, string> = {};
  for (const l of SUPPORTED_LOCALES) languages[l] = localizedPath(pathFor(paths, l), l);
  languages["x-default"] = localizedPath(pathFor(paths, DEFAULT_LOCALE), DEFAULT_LOCALE);
  if (pathFor(paths, DEFAULT_LOCALE) === "/") languages["uz-Cyrl"] = UZ_CYRILLIC_PATH; // the home page's Cyrillic twin
  return { canonical: localizedPath(pathFor(paths, locale), locale), languages };
}

/** Absolute alternates for the sitemap (`<xhtml:link rel="alternate" hreflang=…>`). */
export function sitemapAlternates(paths: LocalePaths): { languages: Record<string, string> } {
  const languages: Record<string, string> = {};
  for (const l of SUPPORTED_LOCALES) languages[l] = absoluteUrl(localizedPath(pathFor(paths, l), l));
  languages["x-default"] = absoluteUrl(localizedPath(pathFor(paths, DEFAULT_LOCALE), DEFAULT_LOCALE));
  if (pathFor(paths, DEFAULT_LOCALE) === "/") languages["uz-Cyrl"] = absoluteUrl(UZ_CYRILLIC_PATH);
  return { languages };
}

/** Page 2+ of a listing is its own page for search engines: canonical to itself (not to page 1, which would
 *  hide every product past the first page) and a distinct title. */
export function paged(paths: LocalePaths, page: number): LocalePaths {
  if (page <= 1) return paths;
  if (typeof paths === "string") return `${paths}?page=${page}`;
  return Object.fromEntries(Object.entries(paths).map(([l, p]) => [l, `${p}?page=${page}`]));
}

/** `path` keeping this request's language prefix (/ru/… stays /ru/…) -- the target of a page's own redirect. */
export async function samePrefixPath(path: string): Promise<string> {
  const l = (await headers()).get(LOCALE_HEADER) as Locale | null;
  return l && (SUPPORTED_LOCALES as readonly string[]).includes(l) ? localizedPath(path, l) : path;
}

/** The sitemap URL of one language version. */
export function sitemapUrl(paths: LocalePaths, l: Locale): string {
  return absoluteUrl(localizedPath(pathFor(paths, l), l));
}

interface PageSeo {
  path: LocalePaths;
  title?: string | Metadata["title"];
  description?: string | null;
  image?: string | null;
  imageAlt?: string;
  keywords?: string[];
  noindex?: boolean;
  type?: "website" | "article";
}

export const TITLE_MAX = 65;
const DESCRIPTION_MAX = 160; // the snippet Google shows; longer was cut mid-word in results

/** Metadata for an indexable page: title/description, canonical + hreflang, Open Graph and Twitter card. */
export async function pageMetadata({ path, title, description, image, imageAlt, keywords, noindex, type = "website" }: PageSeo): Promise<Metadata> {
  const [locale, { name: siteName }] = await Promise.all([getLocale() as Promise<Locale>, getBrand()]);
  const url = localizedPath(pathFor(path, locale), locale);
  const desc = description ? clip(description, 300) : undefined;
  const ogTitle = typeof title === "string" ? title : title && typeof title === "object" && "absolute" in title ? String(title.absolute) : undefined;
  const ogImage = image || DEFAULT_OG_IMAGE;
  // Google shows ~60 characters: a long product name plus " | NUTRIZONE" pushed "narxi Toshkentda" out of sight,
  // so a title that would pass that drops the site-name suffix (Google prints the site name above the result anyway).
  const fullTitle = typeof title === "string" && title.length + siteName.length + 3 > TITLE_MAX ? { absolute: title } : title;
  return {
    ...(fullTitle ? { title: fullTitle } : {}),
    ...(desc ? { description: clip(desc, DESCRIPTION_MAX) } : {}),
    ...(keywords?.length ? { keywords } : {}),
    alternates: languageAlternates(path, locale),
    openGraph: {
      type,
      url,
      siteName,
      locale: OG_LOCALE[locale],
      alternateLocale: SUPPORTED_LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      ...(ogTitle ? { title: ogTitle } : {}),
      ...(desc ? { description: clip(desc, 200) } : {}),
      images: [{ url: ogImage, alt: imageAlt ?? ogTitle ?? "", ...(image ? {} : { width: 1200, height: 630 }) }],
    },
    twitter: { card: "summary_large_image", ...(ogTitle ? { title: ogTitle } : {}), ...(desc ? { description: clip(desc, 200) } : {}), images: [ogImage] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

const SIZE_PART = /\d[\d.,]*\s*(?:g|gr|kg|mg|mcg|ml|l|lb|lbs|oz|porsiya|kapsula|tabletka|softgel|kapsul|tablet|tablets|capsules|caps|softgels|servings|gummies|chewables|sachets|sticks|шт|г|кг|мл|л|капсул|таблет|порци|мягких|желатиновых|жевательных|пакетиков|саше|пастилок)/i;

/**
 * The product name to put in the <title>: Google shows about 60 characters, so a long name ("Brand Product —
 * descriptor, flavour, 300 g (60 porsiya)") is shortened step by step until `fits` accepts it -- serving counts in
 * brackets go first, then the flavour, then the descriptor, keeping the brand + product + size as long as possible.
 * The page's H1 and structured data keep the full name. `fitsLoosely` is the allowance for keeping a bracketed
 * local-language name in the product's own name.
 */
export function seoProductName(name: string, fits: (candidate: string) => boolean, fitsLoosely: (candidate: string) => boolean = fits): string {
  const tidy = (s: string) => s.replace(/\s+/g, " ").replace(/\s+([,)])/g, "$1").replace(/[,\s—-]+$/, "").trim();
  const candidates: string[] = [name];
  const noCounts = tidy(name.replace(/\s*\([^)]*\d[^)]*\)/g, ""));
  candidates.push(noCounts);
  const dash = noCounts.indexOf(" — ");
  if (dash > 0) {
    const head = noCounts.slice(0, dash).trim();
    const parts = noCounts.slice(dash + 3).split(/,\s+/).map((x) => x.trim()).filter(Boolean);
    const size = parts.filter((x) => SIZE_PART.test(x));
    const other = parts.filter((x) => !SIZE_PART.test(x));
    if (other.length && size.length) candidates.push(`${head} — ${[other[0], ...size].join(", ")}`);
    if (size.length) candidates.push(`${head} — ${size.join(", ")}`);
    if (other.length) candidates.push(`${head} — ${other[0]}`);
    candidates.push(head);
    // A bracketed Uzbek/Russian name ("Iron Bisglycinate (temir bisglitsinat)") is what local shoppers type, so a
    // slightly long title keeps it rather than lose it.
    const bare = tidy(head.replace(/\s*\([^)]*\)/g, ""));
    return candidates.find(fits) ?? (bare !== head && fitsLoosely(head) ? head : bare);
  }
  return candidates.find(fits) ?? candidates[candidates.length - 1];
}

/** Plain text of at most `max` characters, cut at a word boundary (meta descriptions, JSON-LD). */
export function clip(text: string, max: number): string {
  const plain = text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max * 0.6)).replace(/[\s,.;:–—-]+$/, "")}…`;
}

/** schema.org BreadcrumbList from (name, path) pairs -- Google shows it instead of the raw URL. */
export function breadcrumbJsonLd(items: { name: string; path: string }[], locale: Locale): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(localizedPath(it.path, locale)) })),
  };
}

/** A store's own text makes the meta description only when it reads as one: a bare link or a one-liner
 *  ("LifeSport — Shayxontohur. https://t.me/...") loses to the address + hours template. */
export function storeMetaDescription(own: string | null | undefined, template: string): string {
  const text = (own ?? "").replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim();
  return text.length >= 80 ? text : template;
}
