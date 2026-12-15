import Link from "@/components/LocaleLink";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessageCircle, Star } from "lucide-react";
import { getLocale } from "next-intl/server";
import { getStoreBySlug } from "@/lib/store-api";
import { localizedPath, type Locale } from "@/i18n/config";

/**
 * `/review/<branch>` -- where the QR card at each branch's till points (printed once, so the address must never change).
 * Shows ⭐ Google and ⭐ Yandex buttons for that branch's own map card; a branch without one gets NutriZone's own cards.
 * Change a card in Dashboard → Filiallar (google_maps_url / yandex_maps_url) and every printed QR follows.
 * No reward is offered and every visitor sees the same buttons (Google/Yandex review policies). Not indexed.
 */

// NUTRIZONE (Qo'yliq): Google Place ID derived from the Maps feature id and checked in Maps, Yandex org 131858117404.
const NZ_GOOGLE = "https://search.google.com/local/writereview?placeid=ChIJk3KlsR9frjgRpScJnyLjlR4";
const NZ_GOOGLE_CID = "2203917330504296357";
const NZ_YANDEX = "https://yandex.uz/maps/org/131858117404/reviews/?add-review=true";

const TEXT = {
  uz: {
    title: "Bizni baholang",
    thanks: "Xaridingiz uchun rahmat!",
    lead: "Xizmatimiz yoqqan bo'lsa, xaritada bir-ikki so'z yozib qoldiring — bu boshqa xaridorlarga ishonchli do'konni topishga yordam beradi. Bor-yo'g'i 1 daqiqa.",
    google: "Google'da baholash",
    yandex: "Yandex'da baholash",
    online: "NutriZone onlayn do'koni kartasi",
    problem: "Biror narsa yoqmadimi? Bizga yozing — darhol hal qilamiz.",
    contact: "Bog'lanish",
    shop: "Saytga o'tish",
  },
  ru: {
    title: "Оцените нас",
    thanks: "Спасибо за покупку!",
    lead: "Если вам понравился наш сервис, оставьте пару слов на карте — это помогает другим покупателям найти надёжный магазин. Всего 1 минута.",
    google: "Оценить в Google",
    yandex: "Оценить в Яндексе",
    online: "Карточка онлайн-магазина NutriZone",
    problem: "Что-то не понравилось? Напишите нам — сразу решим.",
    contact: "Связаться",
    shop: "Перейти на сайт",
  },
  en: {
    title: "Rate us",
    thanks: "Thank you for shopping with us!",
    lead: "If you liked our service, leave a few words on the map — it helps other shoppers find a store they can trust. It takes one minute.",
    google: "Rate on Google",
    yandex: "Rate on Yandex",
    online: "NutriZone online store card",
    problem: "Something went wrong? Write to us and we'll fix it right away.",
    contact: "Contact us",
    shop: "Go to the shop",
  },
} as const;

/** The branch's Yandex card opened on its "write a review" form. */
function yandexReview(url: string): string {
  const m = /yandex\.[a-z.]+\/maps\/org\/(?:[^/]+\/)?(\d+)/.exec(url);
  return m ? `https://yandex.uz/maps/org/${m[1]}/reviews/?add-review=true` : url;
}

/** Our own card goes straight to Google's review form; another branch's card opens as the owner saved it. */
function googleReview(url: string): string {
  return url.includes(NZ_GOOGLE_CID) ? NZ_GOOGLE : url;
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = TEXT[locale in TEXT ? (locale as keyof typeof TEXT) : "uz"];
  return { title: t.title, robots: { index: false, follow: false } };
}

export default async function ReviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const t = TEXT[locale in TEXT ? (locale as keyof typeof TEXT) : "uz"];
  let store;
  try {
    store = (await getStoreBySlug(slug)).data;
  } catch {
    notFound();
  }
  const google = store.google_maps_url ? googleReview(store.google_maps_url) : NZ_GOOGLE;
  const yandex = store.yandex_maps_url ? yandexReview(store.yandex_maps_url) : NZ_YANDEX;
  const ownGoogle = Boolean(store.google_maps_url);
  const ownYandex = Boolean(store.yandex_maps_url);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-8 sm:py-14">
      <section className="relative overflow-hidden rounded-[2rem] bg-[radial-gradient(120%_120%_at_0%_0%,#16a34a_0%,#0b1220_60%,#060907_100%)] px-6 pb-8 pt-9 text-center text-white shadow-xl">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="relative">
          <div className="mx-auto mb-4 flex w-max gap-1 text-amber-300" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-7 w-7 fill-current" />)}
          </div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-emerald-200/90">{store.name}</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{t.thanks}</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-white/80">{t.lead}</p>
        </div>
      </section>

      <div className="mt-6 flex flex-col gap-3">
        <a href={google} target="_blank" rel="noopener noreferrer"
           className="flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-white px-5 text-base font-semibold text-slate-900 shadow-md ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-lg dark:bg-slate-900 dark:text-white dark:ring-slate-700">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[#4285F4] text-sm font-bold text-white">G</span>
          {t.google}
        </a>
        {!ownGoogle && <p className="-mt-1 text-center text-xs text-slate-500 dark:text-slate-400">{t.online}</p>}
        <a href={yandex} target="_blank" rel="noopener noreferrer"
           className="flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-white px-5 text-base font-semibold text-slate-900 shadow-md ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-lg dark:bg-slate-900 dark:text-white dark:ring-slate-700">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[#FC3F1D] text-sm font-bold text-white">Я</span>
          {t.yandex}
        </a>
        {!ownYandex && <p className="-mt-1 text-center text-xs text-slate-500 dark:text-slate-400">{t.online}</p>}
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 p-5 text-center dark:border-slate-800">
        <p className="text-sm text-slate-600 dark:text-slate-300">{t.problem}</p>
        <div className="mt-4 flex justify-center gap-3">
          <Link href={localizedPath("/contact", locale)} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-slate-900">
            <MessageCircle className="h-4 w-4" /> {t.contact}
          </Link>
          <Link href={localizedPath("/", locale)} className="inline-flex items-center rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 dark:text-slate-200 dark:ring-slate-700">
            {t.shop}
          </Link>
        </div>
      </div>
    </div>
  );
}
