import Link from "@/components/LocaleLink";
import { ArrowRight, CheckCircle2, ChevronRight, MapPin, Navigation, PackageCheck, Store as StoreIcon, Truck } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/ProductCard";
import StoreCard from "@/components/StoreCard";
import { storeJsonLd } from "@/components/StoreJsonLd";
import { getBrandNameMap, searchProducts, type ProductCard as ProductCardData } from "@/lib/api";
import { getStores, type StoreListItem } from "@/lib/store-api";
import { internalTokenHeader } from "@/lib/internal-token";
import { absoluteUrl } from "@/lib/site-url";
import { clip } from "@/lib/seo";
import { localizedPath, type Locale } from "@/i18n/config";
import { CITIES, cityCopy, cityHref, km, type City } from "@/lib/city-pages";
import { TOP_KINDS, capitalize, fill, kindNoun, sum } from "@/lib/top-lists";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

interface Zone {
  fee: string;
  carrier: string;
  eta: string;
}
export interface DeliveryOptions {
  currency: string;
  zones: { tashkent: Zone; regions: Zone };
  free_from: string | null;
}

/** Live delivery prices/times (Dashboard → Buyurtmalar → Yetkazib berish narxlari); null when the API is down. */
export async function loadDelivery(locale: string): Promise<DeliveryOptions | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/orders/delivery-options?lang=${encodeURIComponent(locale)}`, { headers: internalTokenHeader(), next: { revalidate: 300 } });
    const body = await res.json();
    return res.ok && body?.success ? (body.data as DeliveryOptions) : null;
  } catch {
    return null;
  }
}

export async function loadAllStores(): Promise<StoreListItem[]> {
  try {
    return (await getStores()).results.filter((s) => s.status === "active" || s.status === "coming_soon");
  } catch {
    return [];
  }
}

export interface CityData {
  branches: StoreListItem[];
  nearest: { store: StoreListItem; km: number } | null;
  zone: Zone | null;
  freeFrom: number | null;
  products: ProductCardData[];
  count: number;
  brandNames: Record<string, string>;
}

/** Everything one city page shows, read live. */
export async function loadCity(city: City, locale: string): Promise<CityData> {
  const [stores, delivery, products, brandNames] = await Promise.all([
    loadAllStores(),
    loadDelivery(locale),
    searchProducts({ q: "", inStock: true, sort: "-popularity", pageSize: 8, locale }).catch(() => null),
    getBrandNameMap().catch(() => ({}) as Record<string, string>),
  ]);
  const branches = stores.filter((s) => s.city === city.store && s.status === "active").sort((a, b) => (b.product_count ?? 0) - (a.product_count ?? 0));
  const placed = stores.filter((s) => s.status === "active" && s.latitude != null && s.longitude != null);
  const nearest = branches.length
    ? null
    : placed.map((s) => ({ store: s, km: km(city.lat, city.lng, s.latitude!, s.longitude!) })).sort((a, b) => a.km - b.km)[0] ?? null;
  const free = Number(delivery?.free_from);
  return {
    branches,
    nearest,
    zone: delivery ? (city.tashkent ? delivery.zones.tashkent : delivery.zones.regions) : null,
    freeFrom: Number.isFinite(free) && free > 0 ? free : null,
    products: products?.data ?? [],
    count: products?.pagination?.total_count ?? products?.data.length ?? 0,
    brandNames,
  };
}

/** "В течение 2 рабочих дней" -> "в течение 2 рабочих дней" inside a sentence. */
const inline = (s: string) => (s ? s.charAt(0).toLocaleLowerCase() + s.slice(1) : s);
/** Rounded down to the nearest 50 ("1 244" -> "1 200+") so the count stays true between rebuilds. */
const roundCount = (n: number) => (n >= 100 ? Math.floor(n / 50) * 50 : n);

/** The template values the page title, description, intro and FAQ fill in. */
export function cityVars(city: City, lang: Locale, data: CityData) {
  const c = cityCopy(lang);
  return {
    in: city.in[lang],
    name: city.name[lang],
    count: sum(roundCount(data.count)),
    eta: inline(data.zone?.eta ?? ""),
    price: sum(data.zone?.fee),
    branches: data.branches.length ? fill(c.branchesCount, { n: data.branches.length }) : "",
    list: data.branches.map((s) => `${s.name.replace(/^(nutrizone|lifesport)\s+/i, "") || s.name} (${s.address})`).join("; "),
    addresses: data.branches.length <= 2 ? data.branches.map((s) => s.address).join("; ") : Array.from(new Set(data.branches.map((s) => s.district || s.address))).join(", "),
    store: data.nearest?.store.name ?? "",
    city: data.nearest ? CITIES.find((x) => x.store === data.nearest!.store.city)?.name[lang] ?? data.nearest.store.city : "",
    km: data.nearest ? String(Math.round(data.nearest.km)) : "",
    free: data.freeFrom ? fill(c.freeFrom, { amount: sum(data.freeFrom) }) : "",
  };
}

export default async function CityView({ city, lang }: { city: City; lang: Locale }) {
  const c = cityCopy(lang);
  const data = await loadCity(city, lang);
  const v = cityVars(city, lang, data);
  const F = (s: string) => capitalize(fill(s, v).trim());
  const pageUrl = absoluteUrl(localizedPath(cityHref(city.slug), lang));
  const hasBranch = data.branches.length > 0;
  const priceText = data.zone ? fill(city.tashkent ? c.deliveryPriceUpTo : c.deliveryPriceFrom, { price: v.price }) : "";

  const faq = [
    { q: F(c.qWhere), a: F(hasBranch ? c.aWhereBranch : data.nearest ? c.aWhereNoBranch : c.aFast) },
    ...(data.zone ? [{ q: F(c.qFast), a: F(c.aFast) }, { q: F(c.qPrice), a: F(city.tashkent ? c.aPriceUpTo : c.aPriceFrom) }] : []),
    { q: c.qOriginal, a: c.aOriginal },
    { q: c.qPay, a: c.aPay },
  ];

  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: c.home, item: absoluteUrl(localizedPath("/", lang)) },
        { "@type": "ListItem", position: 2, name: c.breadcrumb, item: absoluteUrl(localizedPath(cityHref(), lang)) },
        { "@type": "ListItem", position: 3, name: v.name, item: pageUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: F(c.h1),
      description: clip(F(hasBranch ? c.description : c.descriptionNoBranch), 300),
      url: pageUrl,
      inLanguage: lang,
      about: { "@type": "City", name: v.name, geo: { "@type": "GeoCoordinates", latitude: city.lat, longitude: city.lng } },
      isPartOf: { "@id": `${absoluteUrl("/")}#website` },
      provider: { "@id": `${absoluteUrl("/")}#organization` },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: data.products.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: absoluteUrl(localizedPath(`/products/${p.slug}`, lang)) })),
      },
    },
    ...data.branches.map((s) => storeJsonLd(s, lang, "NUTRIZONE")),
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <JsonLd data={structured} />
      <nav aria-label={c.breadcrumb} className="mb-5 flex min-w-0 items-center gap-1.5 text-sm text-ink-soft">
        <Link href="/" className="shrink-0 transition-colors hover:text-primary">{c.home}</Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <Link href={cityHref()} className="shrink-0 transition-colors hover:text-primary">{c.breadcrumb}</Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span className="truncate text-ink-muted">{v.name}</span>
      </nav>

      <header className="max-w-3xl">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
          <MapPin className="h-4 w-4" aria-hidden="true" />{hasBranch ? v.branches : c.deliveryOnly}
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{F(c.h1)}</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-ink-muted">{F(hasBranch ? c.introBranch : c.introNoBranch)}</p>
      </header>

      {/* delivery + pickup facts */}
      <section className="mt-6 grid gap-3 sm:grid-cols-3" aria-labelledby="city-delivery">
        {data.zone && (
          <div className="nz-glass rounded-2xl p-5 sm:col-span-2">
            <h2 id="city-delivery" className="flex items-center gap-2 text-sm font-semibold text-ink"><Truck className="h-5 w-5 text-primary" aria-hidden="true" />{F(c.deliveryTitle)}</h2>
            <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
              <div><dt className="text-xs text-ink-soft">{c.deliveryPrice}</dt><dd className="mt-0.5 font-bold text-ink">{priceText}</dd></div>
              <div><dt className="text-xs text-ink-soft">{c.deliveryEta}</dt><dd className="mt-0.5 font-bold text-ink">{data.zone.eta}</dd></div>
              <div><dt className="text-xs text-ink-soft">{c.deliveryCarrier}</dt><dd className="mt-0.5 font-bold text-ink">{data.zone.carrier}</dd></div>
            </dl>
            <p className="mt-3 text-xs text-ink-muted">
              {v.free} <Link href="/delivery" className="font-semibold text-primary">{c.deliveryMore} →</Link>
            </p>
          </div>
        )}
        <div className="nz-glass rounded-2xl p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink"><StoreIcon className="h-5 w-5 text-primary" aria-hidden="true" />{hasBranch ? c.pickupTitle : c.noBranchTitle}</p>
          {hasBranch ? (
            <p className="mt-3 text-lg font-bold text-ink">{c.pickupFree}</p>
          ) : data.nearest ? (
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">{F(c.noBranchText)}</p>
          ) : null}
        </div>
      </section>

      {hasBranch && (
        <section className="mt-10" aria-labelledby="city-branches">
          <h2 id="city-branches" className="text-xl font-semibold tracking-tight text-ink">{F(c.branchesTitle)}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.branches.map((s) => <StoreCard key={s.id} store={s} />)}
          </div>
        </section>
      )}

      {!hasBranch && data.nearest && (
        <p className="mt-4 flex items-center gap-2 text-sm">
          <Navigation className="h-4 w-4 text-primary" aria-hidden="true" />
          <Link href={`/store/${data.nearest.store.slug}`} className="font-semibold text-primary">{data.nearest.store.name} — {data.nearest.store.address} →</Link>
        </p>
      )}

      {data.products.length > 0 && (
        <section className="mt-10" aria-labelledby="city-best">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="city-best" className="text-xl font-semibold tracking-tight text-ink">{c.bestTitle}</h2>
              <p className="mt-1 text-sm text-ink-muted">{c.bestLead}</p>
            </div>
            <Link href="/products" className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-primary sm:inline-flex">{c.allProducts}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {data.products.map((p) => <ProductCard key={p.id} product={p} brandName={data.brandNames[p.brand_id ?? ""] ?? null} />)}
          </div>
        </section>
      )}

      <nav className="mt-10" aria-labelledby="city-kinds">
        <h2 id="city-kinds" className="text-sm font-bold uppercase tracking-wide text-ink-soft">{c.kindsTitle}</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {TOP_KINDS.map((k) => (
            <li key={k.slug}><Link href={`/top/${k.slug}`} className="nz-glass inline-flex rounded-full px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:text-primary">{capitalize(kindNoun(k, lang))}</Link></li>
          ))}
        </ul>
      </nav>

      <section className="nz-glass mt-10 rounded-2xl p-5" aria-labelledby="city-why">
        <h2 id="city-why" className="flex items-center gap-2 text-lg font-semibold text-ink"><PackageCheck className="h-5 w-5 text-primary" aria-hidden="true" />{c.whyTitle}</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {c.why.map((w) => <li key={w} className="flex gap-2 text-sm text-ink-muted"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{w}</li>)}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="city-faq">
        <h2 id="city-faq" className="text-xl font-semibold tracking-tight text-ink">{c.faqTitle}</h2>
        <div className="mt-3 space-y-3">
          {faq.map((f) => (
            <details key={f.q} className="nz-glass rounded-2xl p-4" open>
              <summary className="cursor-pointer list-none text-[15px] font-semibold text-ink">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <nav className="mt-10" aria-labelledby="city-others">
        <h2 id="city-others" className="text-sm font-bold uppercase tracking-wide text-ink-soft">{c.otherCities}</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {CITIES.filter((x) => x.slug !== city.slug).map((x) => (
            <li key={x.slug}><Link href={cityHref(x.slug)} className="nz-glass inline-flex rounded-full px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:text-primary">{x.name[lang]}</Link></li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

/** /sport-ozuqalari: every city, branch cities first. */
export async function CityIndexView({ lang }: { lang: Locale }) {
  const c = cityCopy(lang);
  const stores = await loadAllStores();
  const counts = new Map<string, number>();
  for (const s of stores) if (s.status === "active") counts.set(s.city, (counts.get(s.city) ?? 0) + 1);
  const cities = [...CITIES].sort((a, b) => Number(Boolean(counts.get(b.store))) - Number(Boolean(counts.get(a.store))));
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: c.home, item: absoluteUrl(localizedPath("/", lang)) },
        { "@type": "ListItem", position: 2, name: c.breadcrumb, item: absoluteUrl(localizedPath(cityHref(), lang)) },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: c.indexH1,
      itemListElement: cities.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: capitalize(fill(c.h1, { in: x.in[lang] })), url: absoluteUrl(localizedPath(cityHref(x.slug), lang)) })),
    },
  ];
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
      <JsonLd data={structured} />
      <nav aria-label={c.breadcrumb} className="mb-5 flex items-center gap-1.5 text-sm text-ink-soft">
        <Link href="/" className="transition-colors hover:text-primary">{c.home}</Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        <span className="text-ink-muted">{c.breadcrumb}</span>
      </nav>
      <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{c.indexH1}</h1>
      <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink-muted">{c.indexLead}</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((x) => {
          const n = counts.get(x.store) ?? 0;
          return (
            <li key={x.slug}>
              <Link href={cityHref(x.slug)} className="nz-glass nz-glass-interactive group flex h-full items-start gap-3 rounded-2xl p-4">
                {n ? <StoreIcon className="mt-0.5 h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" /> : <Truck className="mt-0.5 h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />}
                <span>
                  <span className="block text-sm font-semibold text-ink group-hover:text-primary">{capitalize(fill(c.h1, { in: x.in[lang] }))}</span>
                  <span className="mt-1 block text-xs text-ink-muted">{n ? `${c.withBranch} · ${fill(c.branchesCount, { n })}` : c.deliveryOnly}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
