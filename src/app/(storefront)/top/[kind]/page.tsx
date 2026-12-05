import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookOpen, ChevronRight, Info, Package, ShieldAlert, Star, Trophy } from "lucide-react";
import { getLocale } from "next-intl/server";
import JsonLd from "@/components/JsonLd";
import MediaImage from "@/components/MediaImage";
import { ErrorState } from "@/components/ui";
import { getBlogPosts } from "@/lib/api";
import { guidesFor } from "@/lib/category-guides";
import { categoryPath } from "@/lib/entity-paths";
import { breadcrumbJsonLd, clip, pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site-url";
import { localizedPath, type Locale } from "@/i18n/config";
import { TOP_COPY, TOP_KINDS, capitalize, fill, sum, topKind, type TopKind } from "@/lib/top-lists";
import { TOP_N, loadTop, type TopData, type TopRow } from "@/lib/top-data";

export const revalidate = 3600;

function vars(kind: TopKind, locale: Locale, data: TopData | null) {
  return {
    noun: kind.noun[locale],
    n: Math.min(TOP_N, data?.rows.length || TOP_N),
    year: new Date().getFullYear(),
    count: data?.count ?? 0,
    min: sum(data?.minPrice),
    max: sum(data?.maxPrice),
  };
}

export async function generateMetadata({ params }: { params: Promise<{ kind: string }> }): Promise<Metadata> {
  const { kind: slug } = await params;
  const kind = topKind(slug);
  if (!kind) return {};
  const locale = (await getLocale()) as Locale;
  const data = await loadTop(kind, locale).catch(() => null);
  const c = TOP_COPY[locale];
  const v = vars(kind, locale, data);
  return pageMetadata({
    path: `/top/${kind.slug}`,
    title: { absolute: fill(c.title, v) },
    description: fill(c.description, v),
    type: "article",
    noindex: !data || data.rows.length === 0,
  });
}

function Facts({ kind, locale, data }: { kind: TopKind; locale: Locale; data: TopData }) {
  const c = TOP_COPY[locale];
  const items = [
    fill(c.factCount, { count: data.count }),
    data.minPrice != null && data.maxPrice != null ? fill(c.factPrice, { min: sum(data.minPrice), max: sum(data.maxPrice) }) : null,
    kind.protein && data.cheapest25 != null ? fill(c.factProtein, { value: sum(data.cheapest25) }) : null,
    data.cheapestServing != null ? fill(c.factServing, { value: sum(data.cheapestServing) }) : null,
    data.brands.length ? fill(c.factBrands, { brands: data.brands.slice(0, 8).join(", ") }) : null,
  ].filter(Boolean);
  return (
    <section className="nz-glass mt-6 rounded-2xl p-5" aria-labelledby="top-facts">
      <h2 id="top-facts" className="text-sm font-bold uppercase tracking-wide text-ink-soft">{c.facts}</h2>
      <ul className="mt-2 grid gap-1.5 text-sm text-ink-muted sm:grid-cols-2">
        {items.map((it) => <li key={it} className="flex gap-2"><span className="text-primary" aria-hidden="true">•</span>{it}</li>)}
      </ul>
    </section>
  );
}

function RankRow({ row, place, kind, locale }: { row: TopRow; place: number; kind: TopKind; locale: Locale }) {
  const c = TOP_COPY[locale];
  const p = row.product;
  const href = `/products/${p.slug}`;
  const stats = [
    row.size ? [c.size, row.size] : null,
    row.servings ? [c.servings, String(row.servings)] : null,
    row.perServing ? [c.perServing, `${sum(row.perServing)} ${c.som}`] : null,
    kind.protein && row.per25 ? [c.per25, `${sum(row.per25)} ${c.som}`] : null,
  ].filter((s): s is string[] => s !== null);
  return (
    <li className="nz-glass flex gap-4 rounded-2xl p-4">
      <div className="flex w-8 shrink-0 flex-col items-center pt-1">
        <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${place <= 3 ? "bg-primary text-primary-contrast" : "bg-primary-soft text-ink"}`} aria-label={`${c.rank} ${place}`}>{place}</span>
      </div>
      <Link href={href} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white sm:h-24 sm:w-24">
        <MediaImage src={p.primary_image_path} alt={p.name} sizes="96px" padding="p-1.5" fallbackIcon={<Package className="h-8 w-8 text-ink-soft" strokeWidth={1.25} aria-hidden="true" />} />
      </Link>
      <div className="min-w-0 flex-1">
        <h3 className="text-[15px] font-semibold leading-snug text-ink">
          <Link href={href} className="transition-colors hover:text-primary">{p.name}</Link>
        </h3>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-ink-soft">
          {row.brand && <span>{row.brand}</span>}
          {p.rating_count > 0 && p.rating_average != null && (
            <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />{p.rating_average.toFixed(1)} ({p.rating_count} {c.rating})</span>
          )}
        </p>
        {stats.length > 0 && (
          <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
            {stats.map(([k, v]) => (
              <div key={k} className="flex gap-1"><dt className="text-ink-soft">{k}:</dt><dd className="font-medium text-ink">{v}</dd></div>
            ))}
          </dl>
        )}
      </div>
      <div className="hidden shrink-0 flex-col items-end justify-between sm:flex">
        <span className="text-base font-bold text-ink">{sum(row.price)} {c.som}</span>
        <Link href={href} className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-contrast transition-opacity hover:opacity-90">{c.view}</Link>
      </div>
      <span className="self-end text-sm font-bold text-ink sm:hidden">{sum(row.price)}</span>
    </li>
  );
}

/** "Best X in Tashkent -- top 10": live best sellers with label facts, a best-value table, buying tips and an FAQ. */
export default async function TopPage({ params }: { params: Promise<{ kind: string }> }) {
  const { kind: slug } = await params;
  const kind = topKind(slug);
  if (!kind) notFound();
  const locale = (await getLocale()) as Locale;
  const c = TOP_COPY[locale];

  let data: TopData | null;
  try {
    data = await loadTop(kind, locale);
  } catch {
    return <ErrorState message={c.empty} />;
  }
  if (!data) notFound();

  const v = vars(kind, locale, data);
  const Noun = capitalize(v.noun);
  const path = `/top/${kind.slug}`;
  const today = new Date();
  const guideSlugs = guidesFor(data.category, data.categories);
  const guides = guideSlugs.length
    ? await getBlogPosts(50, 1, undefined, locale)
        .then((r) => guideSlugs.map((s) => r.data.find((p) => p.slug === s)).filter((p) => p !== undefined))
        .catch(() => [])
    : [];

  const cheapestServing = data.cheapestServing;
  const faq = [
    { q: fill(c.whereQ, v), a: fill(c.whereA, v) },
    ...(data.minPrice != null ? [{ q: capitalize(fill(c.priceQ, v)), a: fill(cheapestServing != null ? c.priceA : c.priceANoServing, { ...v, serving: sum(cheapestServing) }) }] : []),
    kind.faq[locale],
  ];

  const structured = [
    breadcrumbJsonLd([{ name: c.home, path: "/" }, { name: c.breadcrumb, path: "/top" }, { name: fill(c.listName, v), path }], locale),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: fill(c.h1, v),
      description: clip(fill(c.intro, v), 300),
      numberOfItems: data.rows.length,
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      itemListElement: data.rows.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.product.name, url: absoluteUrl(localizedPath(`/products/${r.product.slug}`, locale)) })),
    },
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: clip(fill(c.h1, v), 110),
      description: clip(fill(c.description, v), 200),
      inLanguage: locale,
      dateModified: today.toISOString(),
      mainEntityOfPage: absoluteUrl(localizedPath(path, locale)),
      author: { "@type": "Organization", name: "NUTRIZONE", url: absoluteUrl("/") },
      publisher: { "@id": `${absoluteUrl("/")}#organization` },
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
      <JsonLd data={structured} />
      <nav aria-label={c.breadcrumb} className="mb-5 flex min-w-0 items-center gap-1.5 text-sm text-ink-soft">
        <Link href="/" className="shrink-0 transition-colors hover:text-primary">{c.home}</Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <Link href="/top" className="shrink-0 transition-colors hover:text-primary">{c.breadcrumb}</Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span className="truncate text-ink-muted">{Noun}</span>
      </nav>

      <header>
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary"><Trophy className="h-4 w-4" aria-hidden="true" />{c.breadcrumb}</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{fill(c.h1, v)}</h1>
        <p className="mt-2 text-xs text-ink-soft">{fill(c.updated, { date: today.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Tashkent" }) })}</p>
        <p className="mt-4 text-[15px] leading-relaxed text-ink-muted">{fill(c.intro, v)}</p>
      </header>

      {data.rows.length === 0 ? (
        <p className="nz-glass mt-6 rounded-2xl p-5 text-sm text-ink-muted">{c.empty}</p>
      ) : (
        <>
          <Facts kind={kind} locale={locale} data={data} />
          <ol className="mt-6 space-y-3">
            {data.rows.map((row, i) => <RankRow key={row.product.id} row={row} place={i + 1} kind={kind} locale={locale} />)}
          </ol>
          <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-ink-soft"><Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{c.method}</p>
        </>
      )}

      {data.value.length > 1 && (
        <section className="mt-10" aria-labelledby="top-value">
          <h2 id="top-value" className="text-xl font-semibold tracking-tight text-ink">{capitalize(fill(c.valueTitle, v))}</h2>
          <p className="mt-1 text-sm text-ink-muted">{kind.protein ? c.valueSubtitleProtein : c.valueSubtitle}</p>
          <div className="nz-glass mt-4 overflow-x-auto rounded-2xl">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-ink-soft">
                <tr>
                  <th className="px-4 py-3 font-semibold">#</th>
                  <th className="px-4 py-3 font-semibold">{Noun}</th>
                  <th className="px-4 py-3 font-semibold">{c.size}</th>
                  <th className="px-4 py-3 text-right font-semibold">{c.price}</th>
                  <th className="px-4 py-3 text-right font-semibold">{c.perServing}</th>
                  {kind.protein && <th className="px-4 py-3 text-right font-semibold">{c.per25}</th>}
                </tr>
              </thead>
              <tbody>
                {data.value.map((r, i) => (
                  <tr key={r.product.id} className="border-t border-border">
                    <td className="px-4 py-3 text-ink-soft">{i + 1}</td>
                    <td className="px-4 py-3"><Link href={`/products/${r.product.slug}`} className="font-medium text-ink hover:text-primary">{r.product.name}</Link></td>
                    <td className="px-4 py-3 text-ink-muted">{r.size ?? "—"}</td>
                    <td className="px-4 py-3 text-right text-ink">{sum(r.price)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-ink">{sum(r.perServing)}</td>
                    {kind.protein && <td className="px-4 py-3 text-right font-semibold text-primary">{sum(r.per25)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="mt-10" aria-labelledby="top-how">
        <h2 id="top-how" className="text-xl font-semibold tracking-tight text-ink">{capitalize(fill(c.howTitle, v))}</h2>
        <ul className="mt-3 space-y-2">
          {kind.tips[locale].map((tip) => (
            <li key={tip} className="flex gap-2.5 text-[15px] leading-relaxed text-ink-muted"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />{tip}</li>
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="top-faq">
        <h2 id="top-faq" className="text-xl font-semibold tracking-tight text-ink">{c.faqTitle}</h2>
        <div className="mt-3 space-y-3">
          {faq.map((f) => (
            <details key={f.q} className="nz-glass group rounded-2xl p-4" open>
              <summary className="cursor-pointer list-none text-[15px] font-semibold text-ink">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{c.disclaimer}
        </p>
      </section>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section aria-labelledby="top-more">
          <h2 id="top-more" className="text-sm font-bold uppercase tracking-wide text-ink-soft">{c.readMore}</h2>
          <ul className="mt-3 space-y-2">
            <li><Link href={categoryPath(data.category)} className="text-sm font-semibold text-primary">{capitalize(fill(c.allIn, v))} →</Link></li>
            {guides.map((g) => (
              <li key={g.slug}><Link href={`/blog/${g.slug}`} className="inline-flex items-start gap-2 text-sm text-ink transition-colors hover:text-primary"><BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{g.title}</Link></li>
            ))}
          </ul>
        </section>
        <nav aria-labelledby="top-others">
          <h2 id="top-others" className="text-sm font-bold uppercase tracking-wide text-ink-soft">{c.otherTops}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {TOP_KINDS.filter((k) => k.slug !== kind.slug).map((k) => (
              <li key={k.slug}><Link href={`/top/${k.slug}`} className="nz-glass inline-flex rounded-full px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:text-primary">{capitalize(k.noun[locale])}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
