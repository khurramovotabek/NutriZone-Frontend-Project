import Link from "@/components/LocaleLink";
import { ChevronRight, Trophy } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/site-url";
import { localizedPath } from "@/i18n/config";
import { TOP_KINDS, capitalize, fill, kindNoun, kindTips, topCopy, topHref, type TopLang } from "@/lib/top-lists";

/** Every "best X -- top 10" list, one card each (/top, /ru/top, /en/top, /oz/top). */
export default function TopIndexView({ lang }: { lang: TopLang }) {
  const c = topCopy(lang);
  const year = new Date().getFullYear();
  const nav = (slug?: string) => (lang === "oz" ? topHref("oz", slug) : slug ? `/top/${slug}` : "/top");
  const home = lang === "oz" ? "/oz" : "/";
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: c.home, item: absoluteUrl(lang === "oz" ? "/oz" : localizedPath("/", lang)) },
        { "@type": "ListItem", position: 2, name: c.breadcrumb, item: absoluteUrl(topHref(lang)) },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: c.indexH1,
      itemListElement: TOP_KINDS.map((k, i) => ({ "@type": "ListItem", position: i + 1, name: fill(c.listName, { noun: kindNoun(k, lang), n: 10 }), url: absoluteUrl(topHref(lang, k.slug)) })),
    },
  ];
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
      <JsonLd data={structured} />
      <nav aria-label={c.breadcrumb} className="mb-5 flex items-center gap-1.5 text-sm text-ink-soft">
        <Link href={home} className="transition-colors hover:text-primary">{c.home}</Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        <span className="text-ink-muted">{c.breadcrumb}</span>
      </nav>
      <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{c.indexH1}</h1>
      <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink-muted">{c.indexIntro}</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TOP_KINDS.map((k) => (
          <li key={k.slug}>
            <Link href={nav(k.slug)} className="nz-glass nz-glass-interactive group flex h-full items-start gap-3 rounded-2xl p-4">
              <Trophy className="mt-0.5 h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
              <span>
                <span className="block text-sm font-semibold text-ink group-hover:text-primary">{capitalize(fill(c.h1, { noun: kindNoun(k, lang), n: 10, year }))}</span>
                <span className="mt-1 line-clamp-2 block text-xs text-ink-muted">{kindTips(k, lang)[0]}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
