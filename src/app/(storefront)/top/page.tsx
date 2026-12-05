import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight, Trophy } from "lucide-react";
import { getLocale } from "next-intl/server";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site-url";
import { localizedPath, type Locale } from "@/i18n/config";
import { TOP_COPY, TOP_KINDS, fill } from "@/lib/top-lists";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const c = TOP_COPY[(await getLocale()) as Locale];
  return pageMetadata({ path: "/top", title: { absolute: fill(c.indexTitle, { year: new Date().getFullYear() }) }, description: c.indexDescription });
}

/** Every "best X -- top 10" list, one card each. */
export default async function TopIndexPage() {
  const locale = (await getLocale()) as Locale;
  const c = TOP_COPY[locale];
  const year = new Date().getFullYear();
  const structured = [
    breadcrumbJsonLd([{ name: c.home, path: "/" }, { name: c.breadcrumb, path: "/top" }], locale),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: c.indexH1,
      itemListElement: TOP_KINDS.map((k, i) => ({ "@type": "ListItem", position: i + 1, name: fill(c.listName, { noun: k.noun[locale], n: 10 }), url: absoluteUrl(localizedPath(`/top/${k.slug}`, locale)) })),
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
      <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink-muted">{c.indexIntro}</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TOP_KINDS.map((k) => (
          <li key={k.slug}>
            <Link href={`/top/${k.slug}`} className="nz-glass nz-glass-interactive group flex h-full items-start gap-3 rounded-2xl p-4">
              <Trophy className="mt-0.5 h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
              <span>
                <span className="block text-sm font-semibold text-ink group-hover:text-primary">{fill(c.h1, { noun: k.noun[locale], n: 10, year })}</span>
                <span className="mt-1 line-clamp-2 block text-xs text-ink-muted">{k.tips[locale][0]}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
