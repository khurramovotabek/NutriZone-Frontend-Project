import Link from "@/components/LocaleLink";
import { MapPin } from "lucide-react";
import { CITIES, CITY_BASE, cityHref } from "@/lib/city-pages";
import type { Locale } from "@/i18n/config";

const COPY: Record<Locale, { title: string; text: string; all: string }> = {
  uz: { title: "Shaharlar bo'yicha", text: "Shahringizdagi filiallar, yetkazib berish narxi va muddati", all: "Barcha shaharlar" },
  ru: { title: "По городам", text: "Магазины в вашем городе, стоимость и сроки доставки", all: "Все города" },
  en: { title: "By city", text: "Stores in your city, delivery price and time", all: "All cities" },
};

/** Internal links to the /sport-ozuqalari city pages (delivery, stores). */
export default function CityLinks({ lang, className = "mt-12" }: { lang: Locale; className?: string }) {
  const c = COPY[lang] ?? COPY.uz;
  return (
    <section className={className} aria-labelledby="city-links">
      <h2 id="city-links" className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">{c.title}</h2>
      <p className="mt-1 text-sm text-ink-muted">{c.text}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {CITIES.map((x) => (
          <li key={x.slug}>
            <Link href={cityHref(x.slug)} className="nz-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:text-primary">
              <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {x.name[lang] ?? x.name.uz}
            </Link>
          </li>
        ))}
        <li>
          <Link href={CITY_BASE} className="inline-flex rounded-full bg-primary px-3 py-1.5 text-sm font-semibold text-white">{c.all}</Link>
        </li>
      </ul>
    </section>
  );
}
