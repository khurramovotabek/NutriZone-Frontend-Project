import Link from "@/components/LocaleLink";
import { ChevronRight } from "lucide-react";
import type { BrandFactsView } from "@/lib/brand-facts";

/** Live facts + FAQ under a brand's products (see lib/brand-facts.ts); the FAQPage JSON-LD is emitted by the page. */
export default function BrandFacts({ view }: { view: BrandFactsView }) {
  return (
    <section className="mt-14" aria-labelledby="brand-facts">
      <h2 id="brand-facts" className="text-xl font-bold tracking-tight text-ink">{view.title}</h2>
      <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {view.stats.map((s) => (
          <div key={s.label} className="nz-glass rounded-2xl p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{s.label}</dt>
            <dd className="mt-1 text-base font-bold text-ink">{s.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-muted">{view.summary}</p>

      <h2 className="mt-10 text-xl font-bold tracking-tight text-ink">{view.faqTitle}</h2>
      <div className="mt-3 space-y-3">
        {view.faq.map((f) => (
          <details key={f.q} className="nz-glass rounded-2xl p-4" open>
            <summary className="cursor-pointer list-none text-[15px] font-semibold text-ink">{f.q}</summary>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{f.a}</p>
            {f.link && (
              <Link href={f.link.href} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                {f.link.label}
                <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </Link>
            )}
          </details>
        ))}
      </div>
    </section>
  );
}
