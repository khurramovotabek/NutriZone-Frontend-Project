/**
 * "<Brand> in NutriZone" block + FAQ on brand pages (page 1). Two thirds of the brands had a one-line description, so
 * 300+ brand URLs were near-duplicates of each other. Every fact here is live catalogue data -- products and how many are
 * in stock, the brand's country, its price range, its main product kinds, what is on sale -- so each brand page answers
 * its own questions ("FuelUp qaysi davlat brendi", "Olimp narxlari", "NOW Foods Toshkentda qayerdan"). Nothing about a
 * brand's history is written here: that stays in the Dashboard description, where it is written from real sources.
 */
import { localizedPath, type Locale } from "@/i18n/config";
import type { CatalogFacets } from "@/lib/api";

export interface BrandFactsInput {
  name: string;
  country: string | null;
  total: number;
  facets: CatalogFacets | undefined;
}

export interface BrandFactsView {
  title: string;
  stats: { label: string; value: string }[];
  summary: string;
  faqTitle: string;
  faq: { q: string; a: string; link?: { href: string; label: string } }[];
}

const SOM: Record<Locale, string> = { uz: "so'm", ru: "сум", en: "sum" };

function money(value: string | null | undefined, locale: Locale): string | null {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n > 0 ? `${n.toLocaleString("en-US").replace(/,/g, " ")} ${SOM[locale]}` : null;
}

function list(items: string[], locale: Locale): string {
  if (items.length < 2) return items[0] ?? "";
  const and = { uz: "va", ru: "и", en: "and" }[locale];
  return `${items.slice(0, -1).join(", ")} ${and} ${items[items.length - 1]}`;
}

export function brandFacts({ name, country, total, facets }: BrandFactsInput, locale: Locale): BrandFactsView | null {
  if (total <= 0) return null;
  const inStock = facets?.in_stock_count ?? null;
  const onSale = facets?.on_sale_count ?? 0;
  const min = money(facets?.price_range?.min, locale);
  const max = money(facets?.price_range?.max, locale);
  const kinds = [...(facets?.category ?? [])].sort((a, b) => b.count - a.count).slice(0, 4);
  const kindText = list(kinds.map((k) => `${k.name} (${k.count})`), locale);
  const range = min && max ? (min === max ? min : `${min} – ${max}`) : null;
  const guide = { href: localizedPath("/blog/original-sport-ozuqasini-qanday-ajratish", locale), label: { uz: "Qalbakisini qanday ajratish — 9 belgi", ru: "Как отличить подделку — 9 признаков", en: "How to spot a fake — 9 signs" }[locale] };
  const delivery = { href: localizedPath("/delivery", locale), label: { uz: "Yetkazib berish shartlari", ru: "Условия доставки", en: "Delivery terms" }[locale] };

  if (locale === "ru") {
    return {
      title: `${name} в NutriZone`,
      stats: [
        { label: "Товаров", value: inStock !== null ? `${total} (в наличии ${inStock})` : String(total) },
        ...(country ? [{ label: "Страна бренда", value: country }] : []),
        ...(range ? [{ label: "Цены", value: range }] : []),
        ...(onSale > 0 ? [{ label: "Со скидкой", value: String(onSale) }] : []),
      ],
      summary: `Товаров ${name} в каталоге NutriZone: ${total}${kindText ? `; больше всего — ${kindText}` : ""}. Только оригинальная продукция с номером партии и сроком годности на упаковке. По Ташкенту доставляем за 1 рабочий день, в регионы Узбекистана — за 2 рабочих дня; самовывоз из филиала бесплатный.`,
      faqTitle: `Частые вопросы про ${name}`,
      faq: [
        ...(country ? [{ q: `${name} — бренд какой страны?`, a: `Страна бренда ${name} — ${country}.` }] : []),
        ...(range ? [{ q: `Сколько стоит ${name}?`, a: `Цены на ${name} в NutriZone — ${range}${onSale > 0 ? `; сейчас ${onSale} товаров со скидкой` : ""}. Актуальная цена — в карточке товара.` }] : []),
        { q: `Где купить ${name} в Ташкенте?`, a: `Закажите на nutrizone.uz или в Telegram-боте: по Ташкенту доставка за 1 рабочий день, в регионы — за 2 рабочих дня. Можно забрать в филиале LifeSport бесплатно.`, link: delivery },
        { q: `${name} в NutriZone оригинал?`, a: `Да. NutriZone продаёт только оригинальную продукцию: на каждой упаковке номер партии и срок годности.`, link: guide },
      ],
    };
  }
  if (locale === "en") {
    return {
      title: `${name} at NutriZone`,
      stats: [
        { label: "Products", value: inStock !== null ? `${total} (${inStock} in stock)` : String(total) },
        ...(country ? [{ label: "Brand country", value: country }] : []),
        ...(range ? [{ label: "Prices", value: range }] : []),
        ...(onSale > 0 ? [{ label: "On sale", value: String(onSale) }] : []),
      ],
      summary: `NutriZone carries ${total} ${name} ${total === 1 ? "product" : "products"}${kindText ? `, most of them ${kindText}` : ""}. Genuine products only, with the batch number and expiry date on every pack. Delivery takes 1 working day in Tashkent and 2 working days to the regions of Uzbekistan; pickup from a branch is free.`,
      faqTitle: `${name} questions`,
      faq: [
        ...(country ? [{ q: `Which country is ${name} from?`, a: `${name}'s country of origin: ${country}.` }] : []),
        ...(range ? [{ q: `How much does ${name} cost?`, a: `${name} prices at NutriZone are ${range}${onSale > 0 ? `; ${onSale} products are on sale right now` : ""}. The current price is on each product card.` }] : []),
        { q: `Where can I buy ${name} in Tashkent?`, a: `Order on nutrizone.uz or in our Telegram bot: delivery takes 1 working day in Tashkent and 2 working days to the regions. Free pickup from a LifeSport branch.`, link: delivery },
        { q: `Is ${name} at NutriZone genuine?`, a: `Yes. NutriZone sells genuine products only: every pack carries its batch number and expiry date.`, link: guide },
      ],
    };
  }
  return {
    title: `${name} — NutriZone'da`,
    stats: [
      { label: "Mahsulotlar", value: inStock !== null ? `${total} ta (${inStock} tasi mavjud)` : `${total} ta` },
      ...(country ? [{ label: "Brend davlati", value: country }] : []),
      ...(range ? [{ label: "Narxlar", value: range }] : []),
      ...(onSale > 0 ? [{ label: "Chegirmada", value: `${onSale} ta` }] : []),
    ],
    summary: `NutriZone katalogida ${name} brendining ${total} ta mahsuloti bor${kindText ? `, eng ko'pi — ${kindText}` : ""}. Faqat original mahsulot: har bir qadoqda partiya raqami va yaroqlilik muddati yozilgan. Toshkent bo'ylab 1 ish kunida, O'zbekiston viloyatlariga 2 ish kunida yetkazamiz; filialdan olib ketish bepul.`,
    faqTitle: `${name} haqida savollar`,
    faq: [
      ...(country ? [{ q: `${name} qaysi davlat brendi?`, a: `${name} — ${country} brendi.` }] : []),
      ...(range ? [{ q: `${name} narxlari qancha?`, a: `NutriZone'da ${name} narxlari ${range}${onSale > 0 ? `; hozir ${onSale} ta mahsulot chegirmada` : ""}. Aniq narx — mahsulot kartochkasida.` }] : []),
      { q: `${name}ni Toshkentda qayerdan sotib olsa bo'ladi?`, a: `nutrizone.uz saytida yoki Telegram bot orqali buyurtma bering: Toshkent bo'ylab 1 ish kunida, viloyatlarga 2 ish kunida yetkazamiz. LifeSport filialidan bepul olib ketishingiz ham mumkin.`, link: delivery },
      { q: `NutriZone'dagi ${name} originalmi?`, a: `Ha. NutriZone faqat original mahsulot sotadi: har bir qadoqda partiya raqami va yaroqlilik muddati bor.`, link: guide },
    ],
  };
}
