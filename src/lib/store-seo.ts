import type { StoreDetail, StoreListItem } from "@/lib/store-api";
import { distanceMeters } from "@/lib/geo-distance";

/**
 * The branch page's own words: who it is, what is on its shelf right now (categories and brands counted from the
 * branch's live stock), its hours, the nearest other branches and an FAQ. Every fact is live data from the stores
 * API -- nothing here is invented -- so each of the 13 branches x 3 languages gets text of its own instead of
 * one shared template sentence (the reason these pages ranked for nothing beyond the branch name).
 */

export type StoreSeoLang = "uz" | "ru" | "en";

export interface StoreSeoView {
  title: string;
  intro: string[];
  categoriesTitle: string;
  categories: { name: string; slug: string; count: number }[];
  brandsTitle: string;
  brands: { name: string; slug: string; count: number }[];
  nearbyTitle: string;
  nearby: { name: string; slug: string; place: string; km: number | null }[];
  faqTitle: string;
  faq: { q: string; a: string }[];
}

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const DAY_SHORT: Record<StoreSeoLang, string[]> = {
  uz: ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"],
  ru: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
};
const CLOSED: Record<StoreSeoLang, string> = { uz: "dam olish", ru: "выходной", en: "closed" };

/** "Du–Ju 10:00–20:00, Sh 10:00–19:00, Ya 10:00–17:00" -- consecutive days with the same hours folded together. */
export function hoursSummary(hours: StoreDetail["working_hours"] | undefined, lang: StoreSeoLang): string {
  if (!hours) return "";
  const cells = DAYS.map((d) => {
    const h = hours[d];
    if (!h) return null;
    return h.closed ? CLOSED[lang] : h.open && h.close ? `${h.open}–${h.close}` : null;
  });
  if (cells.every((c) => c === null)) return "";
  const parts: string[] = [];
  let i = 0;
  while (i < 7) {
    let j = i;
    while (j + 1 < 7 && cells[j + 1] === cells[i]) j++;
    if (cells[i] !== null) {
      const days = i === j ? DAY_SHORT[lang][i] : `${DAY_SHORT[lang][i]}–${DAY_SHORT[lang][j]}`;
      parts.push(`${days} ${cells[i]}`);
    }
    i = j + 1;
  }
  return parts.join(", ");
}

/** "NutriZone Next" -> "Next": lists under a "NutriZone branches" heading don't repeat the brand. */
export const branchShortName = (name: string) => name.replace(/^(nutrizone|lifesport)\s+/i, "") || name;

function tally(products: StoreDetail["products"], key: "brand" | "category", limit: number) {
  const seen = new Map<string, { name: string; slug: string; ids: Set<string> }>();
  for (const p of products) {
    const e = p[key];
    if (!e?.slug || p.quantity <= 0) continue;
    const row = seen.get(e.slug) ?? { name: e.name, slug: e.slug, ids: new Set<string>() };
    row.ids.add(p.product_id);
    seen.set(e.slug, row);
  }
  return [...seen.values()]
    .map((r) => ({ name: r.name, slug: r.slug, count: r.ids.size }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, limit);
}

const list = (items: string[], lang: StoreSeoLang) => {
  if (items.length < 2) return items.join("");
  const and = lang === "uz" ? " va " : lang === "ru" ? " и " : " and ";
  return `${items.slice(0, -1).join(", ")}${and}${items[items.length - 1]}`;
};

export function buildStoreSeo(store: StoreDetail, others: StoreListItem[], lang: StoreSeoLang): StoreSeoView {
  const name = store.name;
  const place = [store.district, store.city].filter(Boolean).join(", ");
  const address = [store.address, store.district, store.city].filter(Boolean).join(", ");
  const productCount = new Set(store.products.filter((p) => p.quantity > 0).map((p) => p.product_id)).size;
  const categories = tally(store.products, "category", 8);
  const brands = tally(store.products, "brand", 12);
  const hours = hoursSummary(store.working_hours, lang);
  const phone = store.phone_numbers?.[0] ?? store.phone ?? "";
  const tg = store.telegram_username ? `@${store.telegram_username.replace(/^@/, "")}` : "";
  const pickup = Boolean(store.pickup_enabled) && store.status === "active";
  // "Whey protein" -> "whey protein" mid-sentence, but "BCAA" / "L-karnitin" keep their capitals
  // (English names are Title Case, so every plain capitalised word is lowered there; uz/ru only the first word)
  const lowerName = (n: string) => n.split(" ").map((w, i) => ((i === 0 || lang === "en") && /^\p{Lu}[\p{Ll}'ʻ’-]+$/u.test(w) ? w.toLowerCase() : w)).join(" ");
  const topCats = list(categories.slice(0, 4).map((c) => `${lowerName(c.name)} (${c.count})`), lang);
  const topBrands = list(brands.slice(0, 6).map((b) => b.name), lang);

  const here = store.latitude != null && store.longitude != null ? { lat: store.latitude, lng: store.longitude } : null;
  const candidates = others.filter((o) => o.slug !== store.slug && o.status !== "inactive");
  const withKm = candidates.map((o) => ({
    o,
    km: here && o.latitude != null && o.longitude != null ? distanceMeters(here, { lat: o.latitude, lng: o.longitude }) / 1000 : null,
  }));
  const sameCity = withKm.filter((x) => x.o.city && x.o.city === store.city);
  const pool = sameCity.length ? sameCity : withKm;
  const nearby = pool
    .sort((a, b) => (a.km ?? 1e9) - (b.km ?? 1e9) || a.o.name.localeCompare(b.o.name))
    .slice(0, 4)
    .map(({ o, km }) => ({ name: o.name, slug: o.slug, place: [o.district, o.city].filter(Boolean).join(", "), km: km == null ? null : Math.round(km * 10) / 10 }));

  if (lang === "ru") {
    const intro = [
      `${name} — магазин спортивного питания NutriZone${place ? ` (${place})` : ""}.${address ? ` Адрес: ${address}.` : ""}${store.landmark ? ` Ориентир: ${store.landmark}.` : ""}`,
      productCount ? `Сейчас в наличии товаров: ${productCount}${topCats ? `, больше всего — ${topCats}` : ""}.${topBrands ? ` Чаще всего здесь берут ${topBrands}.` : ""} Вся продукция оригинальная, с гарантией.` : "",
      [hours ? `Режим работы: ${hours}.` : "", pickup ? "Закажите на сайте и заберите заказ в этом магазине бесплатно — мы сообщим, когда он будет готов." : ""].filter(Boolean).join(" "),
    ].filter(Boolean);
    const faq = [
      address && { q: `Где находится ${name}?`, a: `${address}.${store.landmark ? ` Ориентир: ${store.landmark}.` : ""} Маршрут открывается в Яндекс Картах и Google Maps прямо на этой странице.` },
      hours && { q: `Какой режим работы у ${name}?`, a: `${hours}. Изменения графика на праздники показываются на этой странице заранее.` },
      productCount && { q: `Какие товары есть в ${name}?`, a: `Товаров в наличии: ${productCount}${topCats ? ` — ${topCats}` : ""}.${topBrands ? ` Популярные бренды: ${topBrands}.` : ""} Полный список с ценами — во вкладке «Товары».` },
      { q: `Можно заказать на сайте и забрать в ${name}?`, a: pickup ? "Да. При оформлении выберите самовывоз и этот магазин: самовывоз бесплатный, мы напишем, когда заказ будет готов." : "Самовывоз из этого магазина сейчас недоступен, но заказ с сайта доставим: по Ташкенту за 1 рабочий день, в регионы — за 2." },
      (phone || tg) && { q: `Как связаться с ${name}?`, a: [phone && `Телефон: ${phone}.`, tg && `Telegram: ${tg}.`, "Можно также написать магазину прямо на сайте."].filter(Boolean).join(" ") },
    ].filter(Boolean) as { q: string; a: string }[];
    return { title: `${name} — спортивное питание${place ? `, ${place}` : ""}`, intro, categoriesTitle: "Категории в этом магазине", categories, brandsTitle: "Бренды в этом магазине", brands, nearbyTitle: "Ближайшие магазины NutriZone", nearby, faqTitle: "Частые вопросы", faq };
  }

  if (lang === "en") {
    const intro = [
      `${name} is a NutriZone sports nutrition store${place ? ` in ${place}` : ""}.${address ? ` Address: ${address}.` : ""}${store.landmark ? ` Landmark: ${store.landmark}.` : ""}`,
      productCount ? `It has ${productCount} products in stock right now${topCats ? `, mostly ${topCats}` : ""}.${topBrands ? ` The brands you'll find most here: ${topBrands}.` : ""} Every product is genuine.` : "",
      [hours ? `Opening hours: ${hours}.` : "", pickup ? "Order on the site and collect it from this store for free — we let you know when it's ready." : ""].filter(Boolean).join(" "),
    ].filter(Boolean);
    const faq = [
      address && { q: `Where is ${name}?`, a: `${address}.${store.landmark ? ` Landmark: ${store.landmark}.` : ""} Directions open in Yandex Maps and Google Maps right on this page.` },
      hours && { q: `What are the opening hours of ${name}?`, a: `${hours}. Holiday changes are shown on this page in advance.` },
      productCount && { q: `What does ${name} sell?`, a: `${productCount} products in stock${topCats ? `: ${topCats}` : ""}.${topBrands ? ` Popular brands: ${topBrands}.` : ""} The full list with prices is in the Products tab.` },
      { q: `Can I order online and pick up at ${name}?`, a: pickup ? "Yes. At checkout choose pickup and this store: pickup is free and we message you when the order is ready." : "Pickup from this store is not available right now, but we deliver site orders: 1 working day in Tashkent, 2 to the regions." },
      (phone || tg) && { q: `How do I contact ${name}?`, a: [phone && `Phone: ${phone}.`, tg && `Telegram: ${tg}.`, "You can also message the store right on the site."].filter(Boolean).join(" ") },
    ].filter(Boolean) as { q: string; a: string }[];
    return { title: `${name} — sports nutrition${place ? `, ${place}` : ""}`, intro, categoriesTitle: "Categories in this store", categories, brandsTitle: "Brands in this store", brands, nearbyTitle: "Nearest NutriZone stores", nearby, faqTitle: "Frequently asked questions", faq };
  }

  const intro = [
    `${name} — NutriZone sport ozuqalari do'koni${place ? ` (${place})` : ""}.${address ? ` Manzil: ${address}.` : ""}${store.landmark ? ` Mo'ljal: ${store.landmark}.` : ""}`,
    productCount ? `Hozir filialda ${productCount} xil mahsulot bor${topCats ? `, eng ko'pi — ${topCats}` : ""}.${topBrands ? ` Bu yerda eng ko'p olinadigan brendlar: ${topBrands}.` : ""} Barcha mahsulotlar original.` : "",
    [hours ? `Ish vaqti: ${hours}.` : "", pickup ? "Saytdan buyurtma bering va shu filialdan bepul olib keting — tayyor bo'lganda xabar beramiz." : ""].filter(Boolean).join(" "),
  ].filter(Boolean);
  const faq = [
    address && { q: `${name} qayerda joylashgan?`, a: `${address}.${store.landmark ? ` Mo'ljal: ${store.landmark}.` : ""} Yo'nalishni shu sahifadan Yandex Xaritalar yoki Google Maps'da ochishingiz mumkin.` },
    hours && { q: `${name} ish vaqti qanday?`, a: `${hours}. Bayram kunlaridagi o'zgarishlar shu sahifada oldindan ko'rsatiladi.` },
    productCount && { q: `${name} filialida qanday mahsulotlar bor?`, a: `${productCount} xil mahsulot mavjud${topCats ? `: ${topCats}` : ""}.${topBrands ? ` Mashhur brendlar: ${topBrands}.` : ""} Narxlari bilan to'liq ro'yxat «Mahsulotlar» bo'limida.` },
    { q: `Saytdan buyurtma berib, ${name} filialidan olib ketsa bo'ladimi?`, a: pickup ? "Ha. Buyurtmada «Do'kondan olib ketish» va shu filialni tanlang: olib ketish bepul, tayyor bo'lganda xabar beramiz." : "Hozircha bu filialdan olib ketish yo'q, lekin saytdagi buyurtmani yetkazamiz: Toshkent bo'ylab 1 ish kunida, viloyatlarga 2 ish kunida." },
    (phone || tg) && { q: `${name} bilan qanday bog'lanish mumkin?`, a: [phone && `Telefon: ${phone}.`, tg && `Telegram: ${tg}.`, "Do'konga saytning o'zida ham yozishingiz mumkin."].filter(Boolean).join(" ") },
  ].filter(Boolean) as { q: string; a: string }[];
  return { title: `${name} — sport ozuqalari${place ? `, ${place}` : ""}`, intro, categoriesTitle: "Filialdagi kategoriyalar", categories, brandsTitle: "Filialdagi brendlar", brands, nearbyTitle: "Eng yaqin NutriZone filiallari", nearby, faqTitle: "Ko'p beriladigan savollar", faq };
}
