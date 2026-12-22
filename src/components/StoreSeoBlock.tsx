import Link from "@/components/LocaleLink";
import { ChevronRight, MapPin } from "lucide-react";
import type { StoreSeoView } from "@/lib/store-seo";

/** The branch page's live-fact copy, its shelf (categories + brands, linked), nearest branches and FAQ; JSON-LD below. */
export default function StoreSeoBlock({ view, kmLabel }: { view: StoreSeoView; kmLabel: string }) {
  const faqLd = view.faq.length
    ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: view.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }
    : null;
  return (
    <section className="mt-12 space-y-8" aria-labelledby="store-seo-title">
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />}
      <div>
        <h2 id="store-seo-title" className="text-xl font-bold tracking-tight text-ink">{view.title}</h2>
        <div className="mt-3 max-w-3xl space-y-2 text-sm leading-relaxed text-ink-muted">
          {view.intro.map((p) => <p key={p}>{p}</p>)}
        </div>
      </div>

      {view.categories.length > 0 && (
        <div>
          <h3 className="text-base font-semibold text-ink">{view.categoriesTitle}</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {view.categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/categories/${c.slug}`} className="nz-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:text-primary">
                  {c.name} <span className="text-ink-soft tabular-nums">{c.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {view.brands.length > 0 && (
        <div>
          <h3 className="text-base font-semibold text-ink">{view.brandsTitle}</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {view.brands.map((b) => (
              <li key={b.slug}>
                <Link href={`/brands/${b.slug}`} className="nz-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:text-primary">
                  {b.name} <span className="text-ink-soft tabular-nums">{b.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {view.nearby.length > 0 && (
        <div>
          <h3 className="text-base font-semibold text-ink">{view.nearbyTitle}</h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {view.nearby.map((n) => (
              <li key={n.slug}>
                <Link href={`/store/${n.slug}`} className="nz-glass nz-glass-interactive flex items-center gap-3 rounded-2xl p-3.5">
                  <MapPin className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">{n.name}</span>
                    {n.place && <span className="block truncate text-xs text-ink-muted">{n.place}</span>}
                  </span>
                  {n.km != null && <span className="shrink-0 text-xs font-medium tabular-nums text-ink-soft">{n.km} {kmLabel}</span>}
                  <ChevronRight className="h-4 w-4 shrink-0 text-ink-soft" strokeWidth={2} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {view.faq.length > 0 && (
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink">{view.faqTitle}</h2>
          <div className="mt-3 space-y-3">
            {view.faq.map((f) => (
              <details key={f.q} className="nz-glass rounded-2xl p-4" open>
                <summary className="cursor-pointer list-none text-[15px] font-semibold text-ink">{f.q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
