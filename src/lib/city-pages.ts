/**
 * City landing pages (/sport-ozuqalari/<city>): "sport ozuqalari Andijonda", "спортпит Самарканд", "protein Namangan".
 * Every fact on a page is live data -- the branches in that city (stores API), the delivery price and time for its zone
 * (delivery-options API), the nearest branch by straight-line distance, best sellers in stock -- so each city page
 * answers its own local question instead of repeating one text with a different name. The copy below is only the
 * frame around that data. Cities: every city with a LifeSport branch plus the regional centres we deliver to by BTS.
 */
import type { Locale } from "@/i18n/config";

type L = Record<Locale, string>;

export interface City {
  /** URL segment, same in every language */
  slug: string;
  /** name as the stores API writes `city` (Uzbek Latin) -- branches match on it */
  store: string;
  name: L;
  /** "where" form: Andijonda / в Андижане / in Andijan */
  in: L;
  /** city centre, for the nearest-branch distance */
  lat: number;
  lng: number;
  /** Tashkent city is the courier zone; everywhere else (Tashkent region too) is the BTS regional zone */
  tashkent?: boolean;
}

const c = (slug: string, store: string, uz: string, ru: string, ruIn: string, en: string, lat: number, lng: number, tashkent = false): City => ({
  slug,
  store,
  name: { uz, ru, en },
  in: { uz: `${uz}da`, ru: `в ${ruIn}`, en: `in ${en}` },
  lat,
  lng,
  ...(tashkent ? { tashkent } : {}),
});

export const CITIES: City[] = [
  c("toshkent", "Toshkent", "Toshkent", "Ташкент", "Ташкенте", "Tashkent", 41.3111, 69.2797, true),
  c("andijon", "Andijon", "Andijon", "Андижан", "Андижане", "Andijan", 40.7821, 72.3442),
  c("samarqand", "Samarqand", "Samarqand", "Самарканд", "Самарканде", "Samarkand", 39.6542, 66.9597),
  c("chirchiq", "Chirchiq", "Chirchiq", "Чирчик", "Чирчике", "Chirchiq", 41.4689, 69.5822),
  c("termiz", "Termiz", "Termiz", "Термез", "Термезе", "Termez", 37.2242, 67.2783),
  c("namangan", "Namangan", "Namangan", "Наманган", "Намангане", "Namangan", 40.9983, 71.6726),
  c("fargona", "Farg'ona", "Farg'ona", "Фергана", "Фергане", "Fergana", 40.3864, 71.7864),
  c("qoqon", "Qo'qon", "Qo'qon", "Коканд", "Коканде", "Kokand", 40.5286, 70.9425),
  c("buxoro", "Buxoro", "Buxoro", "Бухара", "Бухаре", "Bukhara", 39.7681, 64.4556),
  c("navoiy", "Navoiy", "Navoiy", "Навои", "Навои", "Navoi", 40.0844, 65.3792),
  c("qarshi", "Qarshi", "Qarshi", "Карши", "Карши", "Karshi", 38.8606, 65.7891),
  c("jizzax", "Jizzax", "Jizzax", "Джизак", "Джизаке", "Jizzakh", 40.1158, 67.8422),
  c("guliston", "Guliston", "Guliston", "Гулистан", "Гулистане", "Gulistan", 40.4897, 68.7842),
  c("urganch", "Urganch", "Urganch", "Ургенч", "Ургенче", "Urgench", 41.55, 60.6333),
  c("nukus", "Nukus", "Nukus", "Нукус", "Нукусе", "Nukus", 42.46, 59.61),
];

export const CITY_BASE = "/sport-ozuqalari";
export const cityHref = (slug?: string) => (slug ? `${CITY_BASE}/${slug}` : CITY_BASE);
export const findCity = (slug: string) => CITIES.find((x) => x.slug === slug) ?? null;

/** Straight-line distance in km (haversine). */
export function km(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLng - aLng) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export interface CityCopy {
  breadcrumb: string;
  home: string;
  indexTitle: string;
  indexH1: string;
  indexLead: string;
  indexDescription: string;
  withBranch: string;
  deliveryOnly: string;
  branchesCount: string;
  title: string;
  h1: string;
  description: string;
  descriptionNoBranch: string;
  introBranch: string;
  introNoBranch: string;
  branchesTitle: string;
  noBranchTitle: string;
  noBranchText: string;
  nearestText: string;
  deliveryTitle: string;
  deliveryPrice: string;
  deliveryPriceFrom: string;
  deliveryPriceUpTo: string;
  deliveryEta: string;
  deliveryCarrier: string;
  pickupTitle: string;
  pickupFree: string;
  freeFrom: string;
  deliveryMore: string;
  bestTitle: string;
  bestLead: string;
  allProducts: string;
  kindsTitle: string;
  whyTitle: string;
  why: string[];
  faqTitle: string;
  qWhere: string;
  aWhereBranch: string;
  aWhereNoBranch: string;
  qFast: string;
  aFast: string;
  qPrice: string;
  aPriceUpTo: string;
  aPriceFrom: string;
  qOriginal: string;
  aOriginal: string;
  qPay: string;
  aPay: string;
  otherCities: string;
  stock: string;
  km: string;
  som: string;
}

export const CITY_COPY: Record<Locale, CityCopy> = {
  uz: {
    breadcrumb: "Shaharlar",
    home: "Bosh sahifa",
    indexTitle: "Sport ozuqalari O'zbekiston shaharlarida — filiallar va yetkazib berish | NUTRIZONE",
    indexH1: "Sport ozuqalari O'zbekiston bo'ylab",
    indexLead: "Shahringizni tanlang: u yerdagi LifeSport filiallari, yetkazib berish narxi va muddati, eng ko'p sotilayotgan protein, kreatin va geynerlar.",
    indexDescription: "Toshkent, Andijon, Samarqand, Chirchiq, Termiz va boshqa shaharlarda original sport ozuqalari: filiallar, yetkazib berish narxi va muddati.",
    withBranch: "Filiali bor",
    deliveryOnly: "Yetkazib berish",
    branchesCount: "{n} ta LifeSport filiali",
    title: "{in} sport ozuqalari — protein, kreatin, geyner | NUTRIZONE",
    h1: "{in} sport ozuqalari",
    description: "{in} original sport ozuqalari: {branches} — {addresses}. Protein, kreatin, geyner, vitaminlar — {count}+ mahsulot. Yetkazib berish {eta}.",
    descriptionNoBranch: "{in} original sport ozuqalari: protein, kreatin, geyner, vitaminlar — {count}+ mahsulot. BTS orqali yetkazib berish {eta}, narxi {price} so'mdan.",
    introBranch: "{in} LifeSport filiallari ishlaydi: mahsulotni o'zingiz ko'rib, maslahat olib, joyida xarid qilishingiz mumkin. Saytdan buyurtma bersangiz, filialdan bepul olib ketasiz yoki manzilingizga yetkazamiz — {eta}.",
    introNoBranch: "{in} hozircha filialimiz yo'q, lekin buyurtmani saytdan bering — BTS orqali {eta} yetkazamiz. Katalogdagi {count}+ original mahsulotning barchasi {in} ham mavjud.",
    branchesTitle: "{in} filiallar",
    noBranchTitle: "Eng yaqin filial",
    noBranchText: "{in} filial yo'q. Eng yaqin filial — {store} ({city}), taxminan {km} km. Ko'pchilik uchun yetkazib berish qulayroq.",
    nearestText: "",
    deliveryTitle: "{name}ga yetkazib berish",
    deliveryPrice: "Narxi",
    deliveryPriceFrom: "{price} so'mdan",
    deliveryPriceUpTo: "{price} so'mgacha",
    deliveryEta: "Muddat",
    deliveryCarrier: "Xizmat",
    pickupTitle: "Filialdan olib ketish",
    pickupFree: "Bepul",
    freeFrom: "{amount} so'mdan yuqori buyurtmalar bepul yetkaziladi.",
    deliveryMore: "Yetkazib berish shartlari",
    bestTitle: "Eng ko'p sotilayotgan mahsulotlar",
    bestLead: "Hozir omborda bor, xaridorlar eng ko'p tanlagan mahsulotlar.",
    allProducts: "Barcha mahsulotlar",
    kindsTitle: "Turini tanlang",
    whyTitle: "Nega NUTRIZONE",
    why: [
      "Faqat rasmiy yetkazib beruvchilardan kelgan original mahsulotlar.",
      "Narx, yetkazib berish narxi va muddati buyurtmadan oldin ko'rinadi.",
      "Payme, Click, Uzum orqali onlayn to'lov; operator buyurtmani qo'ng'iroq qilib tasdiqlaydi.",
      "Har xariddan Coins keshbek.",
    ],
    faqTitle: "Ko'p beriladigan savollar",
    qWhere: "{in} sport ozuqalarini qayerdan sotib olish mumkin?",
    aWhereBranch: "{in} LifeSport filiallarida: {list}. Yoki nutrizone.uz saytida buyurtma bering — filialdan bepul olib ketasiz yoki {eta} yetkazamiz.",
    aWhereNoBranch: "{in} filialimiz yo'q, lekin nutrizone.uz saytida buyurtma bersangiz, BTS orqali {eta} yetkazamiz. Eng yaqin filial — {store}, {city}.",
    qFast: "{in} yetkazib berish qancha vaqt oladi?",
    aFast: "{eta}. Muddat buyurtma tasdiqlangan paytdan ish kunlarida hisoblanadi.",
    qPrice: "{in} yetkazib berish narxi qancha?",
    aPriceUpTo: "Shahar ichida {price} so'mgacha — narx masofaga qarab hisoblanadi va buyurtmadan oldin ko'rinadi. {free}",
    aPriceFrom: "{price} so'mdan (BTS, posilka og'irligiga qarab). Aniq narx buyurtmadan oldin ko'rinadi. {free}",
    qOriginal: "Mahsulotlar originalmi?",
    aOriginal: "Ha. Barcha mahsulotlar rasmiy yetkazib beruvchilardan keladi; qadoqda partiya raqami, yaroqlilik muddati va ishlab chiqaruvchi himoya belgisi bo'ladi.",
    qPay: "Qanday to'lash mumkin?",
    aPay: "Payme, Click yoki Uzum orqali onlayn to'laysiz yoki operator tasdiqlash qo'ng'irog'ida aytgan usulda. Filialda — joyida.",
    otherCities: "Boshqa shaharlar",
    stock: "{n} ta mahsulot",
    km: "km",
    som: "so'm",
  },
  ru: {
    breadcrumb: "Города",
    home: "Главная",
    indexTitle: "Спортивное питание в городах Узбекистана — магазины и доставка | NUTRIZONE",
    indexH1: "Спортивное питание по всему Узбекистану",
    indexLead: "Выберите город: магазины LifeSport в нём, цена и срок доставки, самые продаваемые протеины, креатин и гейнеры.",
    indexDescription: "Оригинальное спортивное питание в Ташкенте, Андижане, Самарканде, Чирчике, Термезе и других городах: магазины, цена и срок доставки.",
    withBranch: "Есть магазин",
    deliveryOnly: "Доставка",
    branchesCount: "магазины LifeSport: {n}",
    title: "Спортивное питание {in} — протеин, креатин, гейнер | NUTRIZONE",
    h1: "Спортивное питание {in}",
    description: "Оригинальное спортпит {in}: {branches} — {addresses}. Протеин, креатин, гейнер, витамины — {count}+ товаров. Доставка {eta}.",
    descriptionNoBranch: "Оригинальное спортпит {in}: протеин, креатин, гейнер, витамины — {count}+ товаров. Доставка BTS {eta}, от {price} сум.",
    introBranch: "{in} работают магазины LifeSport: товар можно посмотреть, получить консультацию и купить на месте. Заказ с сайта можно бесплатно забрать в магазине или получить с доставкой — {eta}.",
    introNoBranch: "{in} пока нет нашего магазина, но заказ с сайта доставим через BTS {eta}. Все {count}+ оригинальных товаров каталога доступны и {in}.",
    branchesTitle: "Магазины {in}",
    noBranchTitle: "Ближайший магазин",
    noBranchText: "{in} магазина нет. Ближайший — {store} ({city}), около {km} км. Обычно удобнее доставка.",
    nearestText: "",
    deliveryTitle: "Доставка: {name}",
    deliveryPrice: "Цена",
    deliveryPriceFrom: "от {price} сум",
    deliveryPriceUpTo: "до {price} сум",
    deliveryEta: "Срок",
    deliveryCarrier: "Служба",
    pickupTitle: "Самовывоз из магазина",
    pickupFree: "Бесплатно",
    freeFrom: "Заказы от {amount} сум доставляем бесплатно.",
    deliveryMore: "Условия доставки",
    bestTitle: "Самые продаваемые товары",
    bestLead: "Есть в наличии сейчас — то, что покупатели выбирают чаще всего.",
    allProducts: "Все товары",
    kindsTitle: "Выберите тип",
    whyTitle: "Почему NUTRIZONE",
    why: [
      "Только оригинальная продукция от официальных поставщиков.",
      "Цена, стоимость и срок доставки видны до оформления заказа.",
      "Онлайн-оплата через Payme, Click, Uzum; оператор подтверждает заказ звонком.",
      "Кешбэк Coins с каждой покупки.",
    ],
    faqTitle: "Частые вопросы",
    qWhere: "Где купить спортивное питание {in}?",
    aWhereBranch: "В магазинах LifeSport {in}: {list}. Или закажите на nutrizone.uz — бесплатный самовывоз из магазина или доставка {eta}.",
    aWhereNoBranch: "{in} нашего магазина нет, но заказ на nutrizone.uz доставим через BTS {eta}. Ближайший магазин — {store}, {city}.",
    qFast: "Сколько идёт доставка {in}?",
    aFast: "{eta}. Срок считается в рабочих днях с момента подтверждения заказа.",
    qPrice: "Сколько стоит доставка {in}?",
    aPriceUpTo: "По городу до {price} сум — цена зависит от расстояния и видна до оформления заказа. {free}",
    aPriceFrom: "От {price} сум (BTS, зависит от веса посылки). Точная цена видна до оформления заказа. {free}",
    qOriginal: "Товары оригинальные?",
    aOriginal: "Да. Вся продукция поступает от официальных поставщиков; на упаковке есть номер партии, срок годности и защитная маркировка производителя.",
    qPay: "Как оплатить?",
    aPay: "Онлайн через Payme, Click или Uzum либо способом, который назовёт оператор при звонке-подтверждении. В магазине — на месте.",
    otherCities: "Другие города",
    stock: "товаров: {n}",
    km: "км",
    som: "сум",
  },
  en: {
    breadcrumb: "Cities",
    home: "Home",
    indexTitle: "Sports nutrition across Uzbekistan — stores and delivery | NUTRIZONE",
    indexH1: "Sports nutrition across Uzbekistan",
    indexLead: "Pick your city: its LifeSport stores, delivery price and time, and the best-selling protein, creatine and gainers.",
    indexDescription: "Genuine sports nutrition in Tashkent, Andijan, Samarkand, Chirchiq, Termez and other cities: stores, delivery price and time.",
    withBranch: "Store",
    deliveryOnly: "Delivery",
    branchesCount: "LifeSport stores: {n}",
    title: "Sports nutrition {in} — protein, creatine, gainers | NUTRIZONE",
    h1: "Sports nutrition {in}",
    description: "Genuine sports nutrition {in}: {branches} — {addresses}. Protein, creatine, gainers, vitamins — {count}+ products. Delivery {eta}.",
    descriptionNoBranch: "Genuine sports nutrition {in}: protein, creatine, gainers, vitamins — {count}+ products. BTS delivery {eta}, from {price} UZS.",
    introBranch: "There are LifeSport stores {in}: see the product, get advice and buy on the spot. Orders placed on the site can be collected free from a store or delivered — {eta}.",
    introNoBranch: "We have no store {in} yet, but orders placed on the site are delivered by BTS {eta}. All {count}+ genuine products in the catalogue are available {in} too.",
    branchesTitle: "Stores {in}",
    noBranchTitle: "Nearest store",
    noBranchText: "No store {in}. The nearest is {store} ({city}), about {km} km away. Delivery is usually easier.",
    nearestText: "",
    deliveryTitle: "Delivery to {name}",
    deliveryPrice: "Price",
    deliveryPriceFrom: "from {price} UZS",
    deliveryPriceUpTo: "up to {price} UZS",
    deliveryEta: "Time",
    deliveryCarrier: "Carrier",
    pickupTitle: "Store pickup",
    pickupFree: "Free",
    freeFrom: "Orders over {amount} UZS are delivered free.",
    deliveryMore: "Delivery terms",
    bestTitle: "Best sellers",
    bestLead: "In stock now — what shoppers choose most.",
    allProducts: "All products",
    kindsTitle: "Pick a type",
    whyTitle: "Why NUTRIZONE",
    why: [
      "Only genuine products from official suppliers.",
      "Price, delivery cost and delivery time are shown before you order.",
      "Pay online with Payme, Click or Uzum; an operator confirms the order by phone.",
      "Coins cashback on every purchase.",
    ],
    faqTitle: "FAQ",
    qWhere: "Where can I buy sports nutrition {in}?",
    aWhereBranch: "At the LifeSport stores {in}: {list}. Or order on nutrizone.uz — free pickup from a store or delivery {eta}.",
    aWhereNoBranch: "We have no store {in}, but orders on nutrizone.uz are delivered by BTS {eta}. The nearest store is {store}, {city}.",
    qFast: "How long does delivery {in} take?",
    aFast: "{eta}. The time counts working days from when the order is confirmed.",
    qPrice: "How much is delivery {in}?",
    aPriceUpTo: "Within the city up to {price} UZS — the price depends on distance and is shown before you order. {free}",
    aPriceFrom: "From {price} UZS (BTS, depends on parcel weight). The exact price is shown before you order. {free}",
    qOriginal: "Are the products genuine?",
    aOriginal: "Yes. Everything comes from official suppliers; each pack carries a batch number, an expiry date and the maker's tamper seal.",
    qPay: "How can I pay?",
    aPay: "Online with Payme, Click or Uzum, or the way the operator names on the confirmation call. In a store — on the spot.",
    otherCities: "Other cities",
    stock: "{n} products",
    km: "km",
    som: "UZS",
  },
};

export const cityCopy = (lang: string) => CITY_COPY[(lang as Locale) in CITY_COPY ? (lang as Locale) : "uz"];

/** City page of a store's city ("Toshkent", "Andijon" ... as the stores API spells it). */
export const cityByStoreName = (name?: string | null) => (name ? CITIES.find((x) => x.store === name.trim()) ?? null : null);
