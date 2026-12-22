/**
 * "<Category> — savollar" block + FAQPage JSON-LD on category pages. Shoppers (and search / AI answers) ask the same
 * things about every shelf: what it costs, which brands carry it, which products sell best, whether anything is on
 * sale, whether it is genuine and how delivery works. Every answer comes from the category's own live catalogue data
 * (in-stock count, cheapest / dearest in-stock price, brand facets, best sellers); a question whose data is missing is
 * left out -- nothing is invented. Shape matches ProductFaqView so the PDP's ProductFaq component renders it.
 */
import { localizedPath, type Locale } from "@/i18n/config";
import type { ProductFaqView } from "@/lib/product-faq";

export interface CategoryFaqInput {
  /** The category's full display name ("Mikrotsellyar kazein", "Men's Multivitamins"). */
  heading: string;
  inStock: number;
  minPrice: number | null;
  maxPrice: number | null;
  cheapest: string | null;
  /** Best sellers, most popular first (in stock). */
  popular: string[];
  /** Brands with the most products here, biggest first. */
  brands: string[];
  onSale: number;
  /** "/top/<kind>" for the category or its nearest ancestor. */
  topHref?: string | null;
  /** The catalogue filtered to this category's deals (LocaleLink adds the language prefix). */
  saleHref?: string | null;
}

const SOM: Record<Locale, string> = { uz: "so'm", ru: "сум", en: "sum" };

function money(n: number, locale: Locale): string {
  return `${Math.round(n).toLocaleString("en-US").replace(/,/g, " ")} ${SOM[locale]}`;
}

function list(items: string[], locale: Locale): string {
  if (items.length < 2) return items[0] ?? "";
  const and = { uz: "va", ru: "и", en: "and" }[locale];
  return `${items.slice(0, -1).join(", ")} ${and} ${items[items.length - 1]}`;
}

/** Russian noun after a number: 1 товар, 2 товара, 5 товаров. */
function ruGoods(n: number): string {
  const d = n % 10, h = n % 100;
  return `${n} ${d === 1 && h !== 11 ? "товар" : d >= 2 && d <= 4 && (h < 12 || h > 14) ? "товара" : "товаров"}`;
}

/** Product names the way a shopper says them: the catalogue line before " — " (descriptor, flavour, pack dropped). */
function short(name: string): string {
  return name.split(" — ")[0].trim() || name;
}

export function categoryFaq(input: CategoryFaqInput, locale: Locale): ProductFaqView | null {
  const { heading: h, inStock, minPrice, maxPrice, onSale } = input;
  if (inStock <= 0) return null;
  // a "best sellers" answer needs at least two products to rank
  const popular = inStock > 1 ? [...new Set(input.popular.map(short))].slice(0, 3) : [];
  const brands = input.brands.slice(0, 6);
  const cheapest = input.cheapest ? short(input.cheapest) : null;
  const range = minPrice && maxPrice && maxPrice > minPrice;
  const top = input.topHref ? { href: localizedPath(input.topHref, locale), label: { uz: "Top 10 reyting", ru: "Рейтинг топ-10", en: "Top 10 ranking" }[locale] } : undefined;
  const guide = { href: localizedPath("/blog/original-sport-ozuqasini-qanday-ajratish", locale), label: { uz: "Qalbakisini qanday ajratish — 9 belgi", ru: "Как отличить подделку — 9 признаков", en: "How to spot a fake — 9 signs" }[locale] };
  const delivery = { href: localizedPath("/delivery", locale), label: { uz: "Yetkazib berish shartlari", ru: "Условия доставки", en: "Delivery terms" }[locale] };
  const sale = input.saleHref ? { href: input.saleHref, label: { uz: "Chegirmadagilarni ko'rish", ru: "Смотреть товары со скидкой", en: "See the deals" }[locale] } : undefined;
  const faq: ProductFaqView["faq"] = [];

  if (locale === "ru") {
    if (minPrice) faq.push({ q: `Какие цены в разделе «${h}»?`, a: range ? `Сейчас в NutriZone в наличии ${ruGoods(inStock)} в этом разделе: цены от ${money(minPrice, locale)} до ${money(maxPrice!, locale)}.${cheapest ? ` Самый доступный вариант — ${cheapest}.` : ""}` : `Сейчас в NutriZone в наличии ${ruGoods(inStock)} в этом разделе, цена — ${money(minPrice, locale)}${inStock > 1 ? " и выше" : ""}.`, link: top });
    if (brands.length > 1) faq.push({ q: `Какие бренды есть в разделе «${h}»?`, a: `${list(brands, locale)}. Вся продукция — оригинал от официальных поставщиков.` });
    if (popular.length > 1) faq.push({ q: `Что чаще всего покупают в разделе «${h}»?`, a: `Самые популярные сейчас: ${list(popular, locale)}.`, link: top });
    if (onSale > 0) faq.push({ q: `Есть ли скидки в разделе «${h}»?`, a: `Да — сейчас скидка действует на ${ruGoods(onSale)} этого раздела. Цены со скидкой отмечены на карточке товара.`, link: sale });
    faq.push({ q: `Товары в NutriZone — оригинал?`, a: `Да. NutriZone продаёт только оригинальную продукцию от официальных поставщиков: на каждой упаковке есть номер партии и срок годности.`, link: guide });
    faq.push({ q: `Как быстро доставят заказ?`, a: `По Ташкенту — за 1 рабочий день, в регионы Узбекистана — за 2 рабочих дня. Самовывоз из филиала NutriZone бесплатный. Оператор свяжется с вами для подтверждения заказа.`, link: delivery });
    return { title: `${h} — частые вопросы`, faq };
  }
  if (locale === "en") {
    if (minPrice) faq.push({ q: `What are the prices in the ${h} section?`, a: range ? `NutriZone has ${inStock} products in stock in this section, priced from ${money(minPrice, locale)} to ${money(maxPrice!, locale)}.${cheapest ? ` The most affordable is ${cheapest}.` : ""}` : `NutriZone has ${inStock} product${inStock > 1 ? "s" : ""} in stock in this section, priced at ${money(minPrice, locale)}${inStock > 1 ? " and up" : ""}.`, link: top });
    if (brands.length > 1) faq.push({ q: `Which brands are in the ${h} section?`, a: `${list(brands, locale)}. Everything is genuine and comes from official suppliers.` });
    if (popular.length > 1) faq.push({ q: `What sells best in ${h}?`, a: `The most popular right now: ${list(popular, locale)}.`, link: top });
    if (onSale > 0) faq.push({ q: `Are there any deals in ${h}?`, a: `Yes — ${onSale} product${onSale > 1 ? "s" : ""} in this section are on sale right now. Discounted prices are marked on the product card.`, link: sale });
    faq.push({ q: `Are the products at NutriZone genuine?`, a: `Yes. NutriZone sells only genuine products from official suppliers: every pack carries a batch number and an expiry date.`, link: guide });
    faq.push({ q: `How fast is delivery?`, a: `1 working day in Tashkent and 2 working days to the regions of Uzbekistan. Pickup from a NutriZone branch is free. An operator contacts you to confirm the order.`, link: delivery });
    return { title: `${h} — FAQ`, faq };
  }
  if (minPrice) faq.push({ q: `${h} narxi qancha?`, a: range ? `Hozir NutriZone'da bu bo'limda ${inStock} ta mahsulot mavjud: narxlar ${money(minPrice, locale)}dan ${money(maxPrice!, locale)}gacha.${cheapest ? ` Eng arzon variant — ${cheapest}.` : ""}` : `Hozir NutriZone'da bu bo'limda ${inStock} ta mahsulot mavjud, narxi ${money(minPrice, locale)}${inStock > 1 ? "dan boshlanadi" : ""}.`, link: top });
  if (brands.length > 1) faq.push({ q: `Qaysi brendlar bor?`, a: `${list(brands, locale)}. Barcha mahsulotlar original, rasmiy yetkazib beruvchilardan.` });
  if (popular.length > 1) faq.push({ q: `Eng ko'p sotilayotganlari qaysi?`, a: `Hozir eng ommaboplari: ${list(popular, locale)}.`, link: top });
  if (onSale > 0) faq.push({ q: `Chegirma bormi?`, a: `Ha — hozir bu bo'limdagi ${onSale} ta mahsulotda chegirma bor. Chegirmali narx mahsulot kartasida ko'rsatilgan.`, link: sale });
  faq.push({ q: `NutriZone'dagi mahsulotlar originalmi?`, a: `Ha. NutriZone faqat rasmiy yetkazib beruvchilardan kelgan original mahsulot sotadi: har bir qadoqda partiya raqami va yaroqlilik muddati bor.`, link: guide });
  faq.push({ q: `Qancha vaqtda yetkaziladi?`, a: `Toshkent bo'ylab 1 ish kunida, O'zbekiston viloyatlariga 2 ish kunida. NutriZone filialidan olib ketish bepul. Buyurtmani tasdiqlash uchun operator siz bilan aloqaga chiqadi.`, link: delivery });
  return { title: `${h}: ko'p beriladigan savollar`, faq };
}
