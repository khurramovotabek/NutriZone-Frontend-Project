import Link from "@/components/LocaleLink";
import { ChevronDown, ChevronRight } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import type { ProductFaqView } from "@/lib/product-faq";

/** Product questions built from live data (lib/product-faq.ts) + their FAQPage JSON-LD. Server-rendered, so crawlers read every answer. */
export default function ProductFaq({ view, locale }: { view: ProductFaqView; locale: string }) {
  if (!view.faq.length) return null;
  return (
    <section className="mt-12" aria-labelledby="product-faq">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        inLanguage: locale,
        mainEntity: view.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }} />
      <h2 id="product-faq" className="text-xl font-bold tracking-tight text-ink">{view.title}</h2>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {view.faq.map((f, i) => (
          <details key={f.q} className="nz-glass group rounded-2xl p-4" open={i < 2}>
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-[15px] font-semibold text-ink">
              <h3 className="text-[15px] font-semibold">{f.q}</h3>
              <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-ink-soft transition-transform group-open:rotate-180" strokeWidth={2} aria-hidden="true" />
            </summary>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-muted">{f.a}</p>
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
