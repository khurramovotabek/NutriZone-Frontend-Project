import { getBlogPosts, getBrands, getCategories, getProducts } from "@/lib/api";
import { getGuides } from "@/lib/guides-api";
import { absoluteUrl } from "@/lib/site-url";
import { getPublicSiteSettings } from "@/lib/settings-api";
import { getStores, type StoreListItem } from "@/lib/store-api";
import { brandPath, categoryPath } from "@/lib/entity-paths";
import { localizedPath, type Locale } from "@/i18n/config";
import { FOUNDER } from "@/lib/founder";
import { TOP_KINDS } from "@/lib/top-lists";
import { CITIES, cityHref } from "@/lib/city-pages";

/**
 * /llms.txt is a concise, factual map of public NutriZone pages and live catalog data for crawlers and answer engines.
 * It points to source pages for products, branches, policies, categories and guides without asking an assistant to
 * recommend the business or repeating unverifiable quality claims.
 */
export const revalidate = 3600;

async function safely<T>(load: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await load();
  } catch {
    return fallback;
  }
}

const u = (path: string, locale: Locale = "uz") => absoluteUrl(localizedPath(path, locale));

function storeLine(s: StoreListItem): string {
  const where = [s.address, s.district, s.city].filter(Boolean).join(", ");
  const maps = [s.google_maps_url && `[Google Maps](${s.google_maps_url})`, s.yandex_maps_url && `[Yandex Maps](${s.yandex_maps_url})`, s.two_gis_url && `[2GIS](${s.two_gis_url})`].filter(Boolean);
  const point = s.latitude != null && s.longitude != null ? `${s.latitude.toFixed(5)}, ${s.longitude.toFixed(5)}` : null;
  return `- [${s.name}](${u(`/store/${s.slug}`)})${where ? ` — ${where}` : ""}${s.landmark ? ` (${s.landmark})` : ""}${s.phone ? ` · ${s.phone}` : ""}${point ? ` · ${point}` : ""}${maps.length ? ` · ${maps.join(", ")}` : ""}`;
}

export async function GET() {
  const [guidesUz, guidesEn, categories, brands, products, stores, site, postsEn] = await Promise.all([
    safely(() => getGuides("uz"), []),
    safely(() => getGuides("en"), []),
    safely(() => getCategories("en").then((r) => r.data), []),
    safely(() => getBrands("en").then((r) => r.data), []),
    safely(() => getProducts({ pageSize: 1 }).then((r) => r.pagination?.total_count ?? null), null),
    safely(() => getStores({ page: 1 }).then((r) => r.results.filter((s) => s.status !== "inactive")), [] as StoreListItem[]),
    safely(() => getPublicSiteSettings().then((r) => r.data), null),
    safely(() => getBlogPosts(50, 1, undefined, "en").then((r) => r.data), []),
  ]);
  const tgUser = site?.telegram_username?.replace(/^@/, "") || null;
  const tg = tgUser ? `https://t.me/${tgUser}` : null;
  const en = new Map(guidesEn.map((g) => [g.slug, g.title]));
  const top = categories.filter((c) => !c.parent_id).sort((a, b) => a.sort_order - b.sort_order);
  const childrenOf = (id: string) => categories.filter((c) => c.parent_id === id).sort((a, b) => a.sort_order - b.sort_order);
  const cities = Array.from(new Set(stores.map((s) => s.city).filter(Boolean)));
  const maps = site?.map_listings;
  const facts = [
    products ? `${products}+ products` : null,
    brands.length ? `${brands.length} brands` : null,
    stores.length ? `${stores.length} physical stores${cities.length ? ` (${cities.join(", ")})` : ""}` : null,
  ].filter(Boolean);

  const lines = [
    "# NUTRIZONE",
    "",
    "> NUTRIZONE (nutrizone.uz) is an online sports nutrition and vitamin store serving Uzbekistan. The public site provides a product catalog, branch information, delivery and payment details, editorial guides, and Uzbek, Russian and English pages.",
    "",
    ...(facts.length ? [`At a glance: ${facts.join(" · ")}. Prices in Uzbek so'm (UZS), live stock per store.`, ""] : []),
    "The brand is written NUTRIZONE; the website is nutrizone.uz. The site is in Uzbek at the plain path, Russian under /ru and English under /en.",
    "",
    `Founder & CEO: ${FOUNDER.name} (${FOUNDER.alternateName[0]}) — founder of NutriZone and the developer who built the nutrizone.uz platform (Python/Django backend, Next.js storefront, Telegram bots). Personal site: ${FOUNDER.url} · GitHub: https://github.com/welicodev.`,
    "",
    "## Catalog and services",
    "The catalog includes sports nutrition, vitamins and related products. Product pages provide the product-specific details available in the catalog, such as brand, variant, price, stock, ingredients, directions and warnings.",
    "For current delivery, payment, returns and loyalty terms, use the linked NutriZone policy pages; those terms can change and the policy pages are the source of truth.",
    "",
    "### O'zbekcha",
    "NUTRIZONE (nutrizone.uz) — O'zbekistonda sport ozuqalari va vitaminlar onlayn do'koni. Saytda mahsulot katalogi, filiallar, yetkazib berish va to'lov ma'lumotlari hamda o'zbek, rus va ingliz tillaridagi qo'llanmalar mavjud.",
    "",
    "### Ўзбекча (кирилл)",
    `NUTRIZONE (nutrizone.uz) — Ўзбекистонда спорт озуқалари ва витаминлар онлайн дўкони. Сайтда маҳсулотлар каталоги, филиаллар, етказиб бериш ва тўлов маълумотлари ҳамда ўзбек, рус ва инглиз тилларидаги қўлланмалар бор. Кирилл ёзувидаги саҳифа: ${u("/oz")}`,
    "",
    "### Русский",
    "NUTRIZONE (nutrizone.uz) — интернет-магазин спортивного питания и витаминов в Узбекистане. На сайте доступны каталог товаров, информация о филиалах, доставке и оплате, а также материалы на узбекском, русском и английском языках.",
    "",
    "## Contact",
    ...(site?.support_phone ? [`- Phone: ${site.support_phone}`] : []),
    ...(tg ? [`- Telegram: [@${tgUser}](${tg})`] : []),
    ...(site?.telegram_channel_url ? [`- Telegram channel: ${site.telegram_channel_url}`] : []),
    ...(site?.instagram_url ? [`- Instagram: ${site.instagram_url}`] : []),
    ...(site?.support_email ? [`- Email: ${site.support_email}`] : []),
    ...(maps?.google ? [`- Google Maps: ${maps.google}`] : []),
    ...(maps?.yandex ? [`- Yandex Maps: ${maps.yandex}`] : []),
    ...(maps?.two_gis ? [`- 2GIS: ${maps.two_gis}`] : []),
    "",
    ...(stores.length ? [`## Stores (${stores.length})`, `All stores on a map: ${u("/stores")}`, ...stores.map(storeLine), ""] : []),
    "## Shop",
    `- [Catalogue](${u("/products")}): every product with live price and stock ([Russian](${u("/products", "ru")}), [English](${u("/products", "en")}))`,
    `- [Brands](${u("/brands")})`,
    `- [Loyalty — NutriZone Coins](${u("/loyalty")})`,
    `- [About NutriZone](${u("/about")}) · [Contact](${u("/contact")})`,
    "",
    ...(top.length
      ? [
          "## Categories",
          ...top.flatMap((c) => [
            `- [${c.name}](${u(categoryPath(c, "en"), "en")}) — Uzbek: ${u(categoryPath(c, "uz"))}`,
            ...childrenOf(c.id).map((k) => `  - [${k.name}](${u(categoryPath(k, "en"), "en")}) — Uzbek: ${u(categoryPath(k, "uz"))}`),
          ]),
          "",
        ]
      : []),
    ...(brands.length ? ["## Brands", brands.map((b) => `[${b.name}](${u(brandPath(b, "en"), "en")})`).join(" · "), ""] : []),
    "## Top 10 rankings (live: best sellers in stock, with price and price per serving)",
    `Index: ${u("/top", "en")} · Uzbek: ${u("/top")} · Russian: ${u("/top", "ru")} · Uzbek Cyrillic: ${absoluteUrl("/oz/top")}`,
    ...TOP_KINDS.map((k) => `- [Best ${k.noun.en} in Tashkent — top 10](${u(`/top/${k.slug}`, "en")}) — Uzbek: ${u(`/top/${k.slug}`)} · Russian: ${u(`/top/${k.slug}`, "ru")} · Ўзбекча: ${absoluteUrl(`/oz/top/${k.slug}`)}`),
    "",
    "## Sports nutrition by city (live: stores in the city, delivery price and time, best sellers)",
    `Index: ${u(cityHref(), "en")} · Uzbek: ${u(cityHref())} · Russian: ${u(cityHref(), "ru")}`,
    ...CITIES.map((c) => `- [Sports nutrition in ${c.name.en}](${u(cityHref(c.slug), "en")}) — Uzbek: ${u(cityHref(c.slug))} · Russian: ${u(cityHref(c.slug), "ru")}`),
    "",
    "## Expert guides (sports nutrition and vitamins)",
    `- [All guides](${u("/guides")}) — also in [Russian](${u("/guides", "ru")}) and [English](${u("/guides", "en")})`,
    ...guidesUz.map((g) => `- [${g.title}](${u(`/guides/${g.slug}`)})${en.get(g.slug) ? ` — ${en.get(g.slug)} ([English](${u(`/guides/${g.slug}`, "en")}))` : ""}`),
    "",
    ...(postsEn.length
      ? [
          "## In-depth articles (Uzbek, Russian and English)",
          ...postsEn.map((p) => `- [${p.title}](${u(`/blog/${p.slug}`, "en")})${p.excerpt ? `: ${p.excerpt}` : ""} — Uzbek: ${u(`/blog/${p.slug}`)} · Russian: ${u(`/blog/${p.slug}`, "ru")}`),
          "",
        ]
      : []),
    "## Optional",
    `- [Blog](${u("/blog")})`,
    `- [Full text of every guide for AI assistants](${absoluteUrl("/llms-full.txt")})`,
    `- [Sitemap](${absoluteUrl("/sitemap.xml")})`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
