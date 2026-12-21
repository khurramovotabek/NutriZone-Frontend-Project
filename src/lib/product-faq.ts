/**
 * "<Product> — savollar" block + FAQPage JSON-LD on product pages. Shoppers (and search engines / AI answers) ask the
 * same things about every product: how much it costs, which sizes and flavours exist, where it is in stock, how many
 * servings a pack holds, how to take it, whether it is genuine and how delivery works. Every answer is built from the
 * product's own live data (price list, variants, branch stock, serving facts, the Dashboard directions text); a question
 * whose data is missing is simply left out -- nothing is invented.
 */
import { localizedPath, type Locale } from "@/i18n/config";
import type { ProductCard } from "@/lib/api";

export interface ProductFaqView {
  title: string;
  faq: { q: string; a: string; link?: { href: string; label: string } }[];
}

const SOM: Record<Locale, string> = { uz: "so'm", ru: "сум", en: "sum" };

function num(value: string | number | null | undefined): number | null {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n > 0 ? n : null;
}

function money(n: number, locale: Locale): string {
  return `${n.toLocaleString("en-US").replace(/,/g, " ")} ${SOM[locale]}`;
}

function list(items: string[], locale: Locale): string {
  if (items.length < 2) return items[0] ?? "";
  const and = { uz: "va", ru: "и", en: "and" }[locale];
  return `${items.slice(0, -1).join(", ")} ${and} ${items[items.length - 1]}`;
}

const UNITS: Record<Locale, Record<string, string>> = {
  uz: { tablet: "tabletka", capsule: "kapsula", gummy: "marmelad", chewable: "chaynaladigan tabletka", softgel: "kapsula" },
  ru: { tablet: "таб.", capsule: "капс.", gummy: "жев. мармелад", chewable: "жев. таб.", softgel: "капс." },
  en: { tablet: "tablets", capsule: "capsules", gummy: "gummies", chewable: "chewables", softgel: "softgels" },
};

function sizeLabel(value: number | null, unit: string, locale: Locale): string | null {
  if (!value) return null;
  const v = Number.isInteger(value) ? String(value) : String(value).replace(/\.0+$/, "");
  return `${v} ${UNITS[locale][unit] ?? unit}`;
}

/** First sentences of the directions text, cut on a sentence end near `max` characters. */
function excerpt(text: string, max = 320): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return end > 80 ? cut.slice(0, end + 1) : `${cut.replace(/\s+\S*$/, "")}…`;
}

export function productFaq(product: ProductCard, locale: Locale, brandName: string | null): ProductFaqView | null {
  // Questions name the product the way a shopper says it ("Hi-Tech L-Glutamine"), not the full catalogue line with
  // descriptor, flavour and pack ("— L-glutamin, ta'msiz, 500 g (100 porsiya)") repeated in every question; the section
  // title keeps the full name.
  const fullName = product.name;
  const name = fullName.split(" — ")[0].trim() || fullName;
  const variants = (product.variants ?? []).filter((v) => v.status === "active" || !v.status);

  // Price: the lowest and highest priced variants (a family) or the product's own price.
  const priced = variants.map((v) => ({ v, p: num(v.price) })).filter((x): x is { v: (typeof variants)[number]; p: number } => x.p !== null);
  const prices = priced.map((x) => x.p);
  const own = num(product.price);
  const min = prices.length ? Math.min(...prices) : own;
  const max = prices.length ? Math.max(...prices) : own;
  const sale = priced.filter((x) => num(x.v.compare_at_price) && num(x.v.compare_at_price)! > x.p);
  const deepest = Math.max(0, ...sale.map((x) => x.v.discount_percent ?? 0));

  // Sizes and flavours that really exist as active variants.
  const base = (v: (typeof variants)[number]) => (v.weight_value ?? 0) * (v.weight_unit === "kg" || v.weight_unit === "l" ? 1000 : 1);
  const sizes = [...new Set([...variants].sort((a, b) => base(a) - base(b)).map((v) => sizeLabel(v.weight_value, v.weight_unit, locale)).filter((s): s is string => Boolean(s)))];
  const flavours = [...new Set(variants.map((v) => v.flavour?.name).filter((s): s is string => Boolean(s)))];

  // Stock: branches with units of any variant + the online warehouse.
  const branches = new Map<string, string>();
  let online = 0;
  for (const v of variants) {
    for (const s of v.store_availability ?? []) if (s.available_quantity > 0) branches.set(s.store_id, s.name);
    online += v.online_availability?.available_quantity ?? 0;
  }
  const inStock = variants.some((v) => v.stock_status !== "out_of_stock") || online > 0 || branches.size > 0;
  // "NutriZone Andijon" -> "Andijon": the sentence already says "N NutriZone branches (...)"
  const branchNames = [...branches.values()].map((n) => n.replace(/^(nutrizone|lifesport)\s+/i, "") || n);
  const branchText = branchNames.length > 5 ? `${branchNames.slice(0, 5).join(", ")}…` : branchNames.join(", ");

  const facts = product.card_facts;
  const servings = facts?.servings ?? product.nutrition?.servings_per_container ?? null;
  const servingG = facts?.serving_g ?? product.nutrition?.serving_size_grams ?? null;
  const perServing = num(facts?.per_serving);
  const choice = sizes.length > 1 || flavours.length > 1;
  const packSize = choice && facts?.size ? facts.size : null;
  const directions = product.directions?.trim() ? excerpt(product.directions) : null;

  const guide = { href: localizedPath("/blog/original-sport-ozuqasini-qanday-ajratish", locale), label: { uz: "Qalbakisini qanday ajratish — 9 belgi", ru: "Как отличить подделку — 9 признаков", en: "How to spot a fake — 9 signs" }[locale] };
  const delivery = { href: localizedPath("/delivery", locale), label: { uz: "Yetkazib berish shartlari", ru: "Условия доставки", en: "Delivery terms" }[locale] };
  const stores = { href: localizedPath("/stores", locale), label: { uz: "Filiallar manzillari", ru: "Адреса филиалов", en: "Branch addresses" }[locale] };
  const brandOf = brandName && !fullName.toLowerCase().includes(brandName.toLowerCase()) ? brandName : null;

  const faq: ProductFaqView["faq"] = [];

  if (locale === "ru") {
    if (min && max) {
      const range = min === max ? money(min, locale) : `от ${money(min, locale)} до ${money(max, locale)}`;
      faq.push({ q: `Сколько стоит ${name}?`, a: `Цена ${name} в NutriZone — ${range}${deepest > 0 ? `; сейчас действует скидка до ${deepest}%` : ""}.${choice ? " Цена зависит от выбранного объёма и вкуса." : ""} Цена на этой странице всегда актуальна.` });
    }
    if (sizes.length > 1 || flavours.length > 1) {
      faq.push({ q: `Какие объёмы и вкусы есть у ${name}?`, a: [sizes.length ? `Объём: ${list(sizes, locale)}.` : "", flavours.length ? `Вкусы: ${list(flavours, locale)}.` : ""].filter(Boolean).join(" ") });
    }
    faq.push(inStock
      ? { q: `Где купить ${name} в Ташкенте?`, a: `${name} есть в наличии${online > 0 ? " на складе интернет-магазина" : ""}${branches.size ? `${online > 0 ? " и" : ""} в ${branches.size} филиалах NutriZone (${branchText})` : ""}. Закажите на nutrizone.uz или в Telegram-боте, либо заберите в филиале бесплатно.`, link: branches.size ? stores : delivery }
      : { q: `Есть ли ${name} в наличии?`, a: `Сейчас ${name} закончился. Напишите нам в Telegram (@nutrizone_admin) — сообщим, когда товар появится.` });
    if (servings) faq.push({ q: `Сколько порций в упаковке ${name}?`, a: `В упаковке${packSize ? ` ${packSize}` : ""} ${servings} порций${servingG ? ` по ${servingG} г` : ""}${perServing ? `; одна порция обходится примерно в ${money(perServing, locale)}` : ""}.` });
    if (directions) faq.push({ q: `Как принимать ${name}?`, a: directions });
    faq.push({ q: `${name} в NutriZone — оригинал?`, a: `Да. NutriZone продаёт только оригинальную продукцию${brandOf ? ` ${brandOf}` : ""}: на каждой упаковке номер партии и срок годности.`, link: guide });
    faq.push({ q: `Как быстро доставят ${name}?`, a: `По Ташкенту — за 1 рабочий день, в регионы Узбекистана — за 2 рабочих дня. Самовывоз из филиала бесплатный. Оператор свяжется с вами для подтверждения заказа.`, link: delivery });
    return { title: `${fullName}: частые вопросы`, faq };
  }
  if (locale === "en") {
    if (min && max) {
      const range = min === max ? money(min, locale) : `from ${money(min, locale)} to ${money(max, locale)}`;
      faq.push({ q: `How much does ${name} cost?`, a: `${name} costs ${range} at NutriZone${deepest > 0 ? `, with up to ${deepest}% off right now` : ""}.${choice ? " The price depends on the size and flavour you pick." : ""} The price on this page is always current.` });
    }
    if (sizes.length > 1 || flavours.length > 1) {
      faq.push({ q: `Which sizes and flavours of ${name} are available?`, a: [sizes.length ? `Sizes: ${list(sizes, locale)}.` : "", flavours.length ? `Flavours: ${list(flavours, locale)}.` : ""].filter(Boolean).join(" ") });
    }
    faq.push(inStock
      ? { q: `Where can I buy ${name} in Tashkent?`, a: `${name} is in stock${online > 0 ? " in our online warehouse" : ""}${branches.size ? `${online > 0 ? " and" : ""} at ${branches.size} NutriZone branches (${branchText})` : ""}. Order on nutrizone.uz or in our Telegram bot, or pick it up at a branch for free.`, link: branches.size ? stores : delivery }
      : { q: `Is ${name} in stock?`, a: `${name} is sold out right now. Message us on Telegram (@nutrizone_admin) and we will tell you when it is back.` });
    if (servings) faq.push({ q: `How many servings are in ${name}?`, a: `One${packSize ? ` ${packSize}` : ""} pack holds ${servings} servings${servingG ? ` of ${servingG} g` : ""}${perServing ? `; a serving costs about ${money(perServing, locale)}` : ""}.` });
    if (directions) faq.push({ q: `How do I take ${name}?`, a: directions });
    faq.push({ q: `Is ${name} at NutriZone genuine?`, a: `Yes. NutriZone sells genuine${brandOf ? ` ${brandOf}` : ""} products only: every pack carries its batch number and expiry date.`, link: guide });
    faq.push({ q: `How fast is ${name} delivered?`, a: `1 working day in Tashkent and 2 working days to the regions of Uzbekistan. Pickup from a branch is free. An operator contacts you to confirm the order.`, link: delivery });
    return { title: `${fullName}: questions and answers`, faq };
  }
  if (min && max) {
    const range = min === max ? money(min, locale) : `${money(min, locale)}dan ${money(max, locale)}gacha`;
    faq.push({ q: `${name} narxi qancha?`, a: `NutriZone'da ${name} narxi — ${range}${deepest > 0 ? `; hozir ${deepest}% gacha chegirma bor` : ""}.${choice ? " Narx tanlangan hajm va ta'mga bog'liq." : ""} Shu sahifadagi narx doim dolzarb.` });
  }
  if (sizes.length > 1 || flavours.length > 1) {
    faq.push({ q: `${name} qanday hajm va ta'mlarda bor?`, a: [sizes.length ? `Hajmlar: ${list(sizes, locale)}.` : "", flavours.length ? `Ta'mlar: ${list(flavours, locale)}.` : ""].filter(Boolean).join(" ") });
  }
  faq.push(inStock
    ? { q: `Toshkentda ${name} qayerdan sotib olinadi?`, a: `${name} mavjud${online > 0 ? ": onlayn do'kon omborida" : ""}${branches.size ? `${online > 0 ? " va" : ":"} ${branches.size} ta NutriZone filialida (${branchText})` : ""}. nutrizone.uz saytida yoki Telegram bot orqali buyurtma bering, yoki filialdan bepul olib keting.`, link: branches.size ? stores : delivery }
    : { q: `${name} hozir bormi?`, a: `Hozircha ${name} tugagan. Telegram orqali @nutrizone_admin ga yozing — mahsulot kelishi bilan xabar beramiz.` });
  if (servings) faq.push({ q: `${name} qadog'ida necha porsiya bor?`, a: `${packSize ? `${packSize} qadoqda` : "Bir qadoqda"} ${servings} porsiya${servingG ? `, har biri ${servingG} g` : ""}${perServing ? `; bir porsiya taxminan ${money(perServing, locale)}ga tushadi` : ""}.` });
  if (directions) faq.push({ q: `${name} qanday ichiladi?`, a: directions });
  faq.push({ q: `NutriZone'dagi ${name} originalmi?`, a: `Ha. NutriZone faqat original${brandOf ? ` ${brandOf}` : ""} mahsulot sotadi: har bir qadoqda partiya raqami va yaroqlilik muddati bor.`, link: guide });
  faq.push({ q: `${name} qancha vaqtda yetkaziladi?`, a: `Toshkent bo'ylab 1 ish kunida, O'zbekiston viloyatlariga 2 ish kunida. Filialdan olib ketish bepul. Buyurtmani tasdiqlash uchun operator siz bilan aloqaga chiqadi.`, link: delivery });
  return { title: `${fullName}: ko'p so'raladigan savollar`, faq };
}
