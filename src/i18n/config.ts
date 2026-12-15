export const SUPPORTED_LOCALES = ["en", "ru", "uz"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "uz";
export const LOCALE_COOKIE = "nz_locale";

/**
 * Every public page has one address per language so search engines can index all three: Uzbek (the
 * default) at the plain path, Russian and English under a prefix -- /products, /ru/products, /en/products.
 * src/proxy.ts strips the prefix and passes the language on in this request header (it wins over the cookie).
 */
export const LOCALE_HEADER = "x-nz-locale";
/** Set by src/proxy.ts on /oz pages (Uzbek in Cyrillic script) -> <html lang="uz-Cyrl">. */
export const SCRIPT_HEADER = "x-nz-script";
export const PREFIXED_LOCALES: readonly Locale[] = ["ru", "en"];

/** "/ru/products/x" → { locale: "ru", path: "/products/x" }; an unprefixed path has no locale of its own. */
export function splitLocalePath(pathname: string): { locale: Locale | null; path: string } {
  for (const l of PREFIXED_LOCALES) {
    if (pathname === `/${l}` || pathname.startsWith(`/${l}/`)) return { locale: l, path: pathname.slice(l.length + 1) || "/" };
  }
  return { locale: null, path: pathname };
}

/** The address of `path` in `locale`: "/products" → "/ru/products"; Uzbek keeps the plain path. */
export function localizedPath(path: string, locale: Locale): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** Paths that are files or APIs, never a page with a /ru or /en twin. */
const NOT_A_PAGE = /^\/(?:api|_next|feeds|pwa|media|og-image)(?:\/|$)|\.[a-z0-9]{2,5}(?:[?#]|$)/i;

/**
 * An in-site link in the page's language: on a Russian page "/categories/sports-nutrition" becomes
 * "/ru/categories/sports-nutrition". Unprefixed links on /ru and /en pages sent every crawler (no language cookie) to
 * the Uzbek page through a 308, so the Russian and English pages had no internal links at all. Uzbek, external,
 * already-prefixed and file links are left alone.
 */
export function localizeHref(href: string, locale: string | null | undefined): string {
  if (!locale || locale === DEFAULT_LOCALE || !PREFIXED_LOCALES.includes(locale as Locale)) return href;
  if (!href.startsWith("/") || href.startsWith("//") || NOT_A_PAGE.test(href)) return href;
  if (splitLocalePath(href.split(/[?#]/)[0]).locale) return href;
  return href === "/" ? `/${locale}` : href.startsWith("/?") || href.startsWith("/#") ? `/${locale}${href.slice(1)}` : `/${locale}${href}`;
}

/**
 * Inlined at the top of <body>: on a /ru or /en address, remembers that language in LOCALE_COOKIE before the page
 * hydrates, so the plain (unprefixed) links on the page keep the visitor in it. src/proxy.ts no longer sends this
 * cookie to a first-time anonymous visitor: a response carrying Set-Cookie is never stored by the nginx page cache
 * (docker/nginx/host-page-cache.conf), which left every /ru and /en page -- two thirds of the sitemap -- rendered
 * cold for each crawler visit (2-5 s). Same attributes as setLocaleCookie (partitioned inside the Telegram Web iframe).
 */
export const LOCALE_BOOT_SCRIPT = `(function(){try{var m=/^\\/(${PREFIXED_LOCALES.join("|")})(?:\\/|$)/.exec(location.pathname);if(!m)return;var c=/(?:^|;\\s*)${LOCALE_COOKIE}=([a-z]{2})/.exec(document.cookie);if(c&&c[1]===m[1])return;var f=false;try{f=window.self!==window.top}catch(e){f=true}var s=location.protocol==='https:';document.cookie='${LOCALE_COOKIE}='+m[1]+'; path=/; max-age=31536000'+(f&&s?'; SameSite=None; Secure; Partitioned':'; SameSite=Lax'+(s?'; Secure':''))}catch(e){}})();`;
