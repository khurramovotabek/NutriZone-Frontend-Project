/**
 * "Best X in Tashkent -- top 10" ranking pages (/top/<kind>): one per popular supplement type, in Uzbek, Russian and
 * English. The list itself is live catalogue data (best sellers first among products in stock, with the label's
 * servings and the price per serving), so the page answers the exact questions people put to Google and ChatGPT --
 * "eng yaxshi protein", "лучший креатин Ташкент", "best whey protein Tashkent price" -- with real numbers no competitor
 * publishes. The copy here is only the buying advice and FAQ around it: general, conservative, no medical promises.
 */
import type { Locale } from "@/i18n/config";

type L = Record<Locale, string>;
type LList = Record<Locale, string[]>;
type Faq = Record<Locale, { q: string; a: string }>;

export interface TopKind {
  /** URL segment: /top/<slug> (same in every language) */
  slug: string;
  /** the category's Uzbek slug (categories API `slugs.uz`) -- the list is that category and everything below it */
  category: string;
  /** plural noun used in headings: "proteinlar", "протеины", "protein powders" */
  noun: L;
  /** protein powders: also rank by the price of 25 g protein */
  protein?: boolean;
  tips: LList;
  faq: Faq;
}

export const TOP_KINDS: TopKind[] = [
  {
    slug: "protein",
    category: "proteinlar",
    protein: true,
    noun: { uz: "proteinlar", ru: "протеины", en: "protein powders" },
    tips: {
      uz: [
        "Bir porsiyada kamida 20–25 g oqsil bo'lsin — yorliqdagi «Protein» qatoriga qarang.",
        "Sut zardobi konsentrati (whey) — eng ommabop va hamyonbop tanlov; laktozaga sezgir bo'lsangiz izolyat yoki gidrolizat oling.",
        "Qadoq narxini emas, porsiya va 25 g oqsil narxini solishtiring — quyidagi jadval aynan shuni hisoblaydi.",
        "Original mahsulotda partiya raqami, yaroqlilik muddati va ishlab chiqaruvchining himoya belgisi bo'ladi.",
      ],
      ru: [
        "В порции должно быть не меньше 20–25 г белка — смотрите строку «Protein» на этикетке.",
        "Концентрат сывороточного белка (whey) — самый популярный и доступный вариант; при чувствительности к лактозе берите изолят или гидролизат.",
        "Сравнивайте не цену банки, а цену порции и 25 г белка — таблица ниже считает именно это.",
        "У оригинала есть номер партии, срок годности и защитная маркировка производителя.",
      ],
      en: [
        "Look for at least 20–25 g of protein per serving — check the «Protein» line on the label.",
        "Whey concentrate is the most popular, best-value choice; if you are sensitive to lactose, pick an isolate or a hydrolysate.",
        "Compare the price per serving and per 25 g of protein, not the price of the tub — the table below does exactly that.",
        "A genuine tub carries a batch number, an expiry date and the maker's tamper seal.",
      ],
    },
    faq: {
      uz: { q: "Kuniga qancha protein ichish kerak?", a: "Sport bilan shug'ullanadiganlarga odatda tana vaznining har kilogrammiga kuniga 1,6–2 g oqsil tavsiya etiladi — bu ovqat bilan birga hisoblanadi. Protein kokteyli shu me'yorni to'ldirish uchun: ko'pincha kuniga 1–2 porsiya yetarli." },
      ru: { q: "Сколько протеина нужно в день?", a: "Тем, кто тренируется, обычно советуют 1,6–2 г белка на килограмм веса в день — вместе с едой. Протеиновый коктейль лишь добирает эту норму: чаще всего хватает 1–2 порций в день." },
      en: { q: "How much protein do I need a day?", a: "People who train are usually advised 1.6–2 g of protein per kilogram of body weight a day, counting food. A protein shake only tops that up: 1–2 servings a day are usually enough." },
    },
  },
  {
    slug: "izolyat",
    category: "izolyat",
    protein: true,
    noun: { uz: "izolyat proteinlar", ru: "изоляты протеина", en: "whey isolates" },
    tips: {
      uz: [
        "Izolyatda oqsil ulushi odatda 85–90% va undan yuqori — porsiyadagi oqsil grammini tekshiring.",
        "Laktoza, yog' va uglevod juda kam: laktozaga sezgirlar va «quritish» davri uchun qulay.",
        "Porsiyasi konsentratdan qimmatroq — farqni 25 g oqsil narxi ustunida ko'rasiz.",
      ],
      ru: [
        "В изоляте обычно 85–90% белка и больше — проверьте граммы белка в порции.",
        "Очень мало лактозы, жиров и углеводов: подходит при чувствительности к лактозе и на «сушке».",
        "Порция дороже концентрата — разницу видно в столбце «цена 25 г белка».",
      ],
      en: [
        "An isolate is usually 85–90% protein or more — check the grams of protein per serving.",
        "Very little lactose, fat and carbohydrate: good for people sensitive to lactose and for cutting.",
        "A serving costs more than a concentrate — the «price of 25 g protein» column shows the gap.",
      ],
    },
    faq: {
      uz: { q: "Izolyat va oddiy proteinning farqi nima?", a: "Izolyat qo'shimcha filtrlanadi: unda oqsil taxminan 90%, laktoza va yog' juda kam. Konsentratda (oddiy whey) oqsil taxminan 70–80%, narxi esa arzonroq. Laktozani yaxshi ko'tarsangiz, konsentrat ham mushak uchun xuddi shunday ishlaydi." },
      ru: { q: "Чем изолят отличается от обычного протеина?", a: "Изолят проходит дополнительную фильтрацию: в нём около 90% белка и очень мало лактозы и жира. В концентрате (обычный whey) около 70–80% белка, зато он дешевле. Если лактоза переносится нормально, концентрат работает на мышцы так же." },
      en: { q: "What is the difference between an isolate and ordinary whey?", a: "An isolate is filtered further: it is about 90% protein with very little lactose or fat. A concentrate (ordinary whey) is about 70–80% protein and costs less. If you tolerate lactose well, a concentrate works just as well for muscle." },
    },
  },
  {
    slug: "kreatin",
    category: "kreatin",
    noun: { uz: "kreatinlar", ru: "креатины", en: "creatine supplements" },
    tips: {
      uz: [
        "Kreatin monogidrat — eng ko'p o'rganilgan va eng arzon shakl; qimmat «yangi» shakllarning afzalligi isbotlanmagan.",
        "Kuniga 3–5 g yetarli: 300 g lik qadoq taxminan 60–100 kunga yetadi.",
        "Ta'msiz kukun porsiya narxi bo'yicha eng tejamkor; «Creapure» belgisi — nemis xomashyosi sifat belgisi.",
      ],
      ru: [
        "Креатин моногидрат — самая изученная и самая недорогая форма; преимущества дорогих «новых» форм не доказаны.",
        "Достаточно 3–5 г в день: банки 300 г хватает примерно на 60–100 дней.",
        "Порошок без вкуса — самый выгодный по цене порции; знак «Creapure» — немецкое сырьё с контролем качества.",
      ],
      en: [
        "Creatine monohydrate is the most studied and the cheapest form; the extra benefit of pricier «new» forms is unproven.",
        "3–5 g a day is enough: a 300 g tub lasts roughly 60–100 days.",
        "Unflavoured powder is the best value per serving; the «Creapure» mark means German raw material with quality control.",
      ],
    },
    faq: {
      uz: { q: "Kreatinni qachon va qancha ichish kerak?", a: "Kuniga 3–5 g, har kuni — mashg'ulot bo'lmagan kunlari ham. Vaqti katta ahamiyatga ega emas; ko'pchilik mashg'ulotdan keyin sharbat yoki protein bilan ichadi. Yuklama fazasi shart emas, faqat suvni ko'proq iching." },
      ru: { q: "Когда и сколько пить креатин?", a: "3–5 г в день, ежедневно — и в дни без тренировок. Время приёма почти не важно; многие пьют после тренировки с соком или протеином. Фаза загрузки не обязательна, просто пейте больше воды." },
      en: { q: "When and how much creatine should I take?", a: "3–5 g a day, every day — rest days included. Timing hardly matters; many people take it after training with juice or a shake. A loading phase is optional; just drink more water." },
    },
  },
  {
    slug: "geyner",
    category: "geynerlar",
    noun: { uz: "geynerlar", ru: "гейнеры", en: "mass gainers" },
    tips: {
      uz: [
        "Porsiyadagi kaloriya va oqsilga qarang: vazn olish uchun odatda 500–1 200 kkal va 30–60 g oqsil.",
        "Tez semirib ketsangiz, uglevodi kamroq «lean gainer» yoki oddiy protein tanlang.",
        "Katta qadoq (3–5 kg) porsiya narxi bo'yicha ancha arzonga tushadi.",
      ],
      ru: [
        "Смотрите калории и белок в порции: для набора массы обычно 500–1 200 ккал и 30–60 г белка.",
        "Если быстро набираете жир — берите «lean gainer» с меньшим количеством углеводов или обычный протеин.",
        "Большая упаковка (3–5 кг) заметно дешевле в пересчёте на порцию.",
      ],
      en: [
        "Check the calories and protein per serving: for mass, usually 500–1,200 kcal and 30–60 g of protein.",
        "If you gain fat easily, pick a lower-carb «lean gainer» or plain protein instead.",
        "A big bag (3–5 kg) is much cheaper per serving.",
      ],
    },
    faq: {
      uz: { q: "Geyner kimga kerak?", a: "Ozg'in, ovqat bilan kunlik kaloriyani to'play olmaydigan va vazni qiyin oshadiganlarga. Agar vazn tez yig'ilsa yoki maqsad — ozish, geyner o'rniga protein tanlang." },
      ru: { q: "Кому нужен гейнер?", a: "Худощавым людям, которым трудно набрать суточные калории едой и сложно набирать вес. Если вес растёт быстро или цель — похудеть, вместо гейнера выбирайте протеин." },
      en: { q: "Who needs a mass gainer?", a: "Slim people who struggle to eat enough calories and find it hard to gain weight. If you gain weight quickly or want to lose fat, choose protein instead." },
    },
  },
  {
    slug: "bcaa",
    category: "bcaa",
    noun: { uz: "BCAA aminokislotalar", ru: "BCAA аминокислоты", en: "BCAA supplements" },
    tips: {
      uz: [
        "Klassik nisbat — 2:1:1 (leytsin : izoleytsin : valin); porsiyada 5–10 g BCAA bo'lsin.",
        "Kunlik oqsilni yetarli olsangiz, BCAA ta'siri kamroq; to'liq EAA kompleksi kengroq tanlov.",
        "Kukun kapsuladan porsiya bo'yicha arzon va mashg'ulot paytida ichishga qulay.",
      ],
      ru: [
        "Классическое соотношение — 2:1:1 (лейцин : изолейцин : валин); в порции 5–10 г BCAA.",
        "Если белка в рационе хватает, эффект BCAA меньше; полный комплекс EAA — более универсальный выбор.",
        "Порошок дешевле капсул в пересчёте на порцию и удобен во время тренировки.",
      ],
      en: [
        "The classic ratio is 2:1:1 (leucine : isoleucine : valine), with 5–10 g of BCAA per serving.",
        "If you already eat enough protein, BCAA adds less; a full EAA blend is the broader choice.",
        "Powder is cheaper per serving than capsules and easy to sip during training.",
      ],
    },
    faq: {
      uz: { q: "BCAA ni qachon ichish kerak?", a: "Odatda mashg'ulot oldidan yoki mashg'ulot davomida 5–10 g. Ayniqsa och qoringa yoki uzoq mashg'ulotlarda foydali." },
      ru: { q: "Когда пить BCAA?", a: "Обычно 5–10 г перед тренировкой или во время неё. Особенно полезно при тренировках натощак и длительных нагрузках." },
      en: { q: "When should I take BCAA?", a: "Usually 5–10 g before or during training. Most useful for fasted or long sessions." },
    },
  },
  {
    slug: "pre-workout",
    category: "pre-workout",
    noun: { uz: "pre-workout komplekslar", ru: "предтренировочные комплексы", en: "pre-workouts" },
    tips: {
      uz: [
        "Porsiyadagi kofein miqdoriga qarang (odatda 150–300 mg); birinchi marta yarim porsiyadan boshlang.",
        "Kechki mashg'ulotlar uchun kofeinsiz (stimulyatorsiz) pump formulalarni tanlang.",
        "Sitrullin, beta-alanin va kofein — ta'siri yaxshi o'rganilgan tarkibiy qismlar.",
      ],
      ru: [
        "Смотрите количество кофеина в порции (обычно 150–300 мг); в первый раз начните с половины порции.",
        "Для вечерних тренировок выбирайте формулы без кофеина (без стимуляторов, «памп»).",
        "Цитруллин, бета-аланин и кофеин — компоненты с хорошо изученным действием.",
      ],
      en: [
        "Check the caffeine per serving (usually 150–300 mg) and start with half a serving the first time.",
        "For evening sessions choose a stimulant-free pump formula.",
        "Citrulline, beta-alanine and caffeine are the well-studied ingredients.",
      ],
    },
    faq: {
      uz: { q: "Pre-workout xavfsizmi?", a: "Sog'lom kattalar uchun yorliqdagi dozada ichilsa — ha. Kunlik jami kofein 400 mg dan oshmasin. Yurak yoki qon bosimi muammosi, homiladorlik va kofeinga sezgirlikda avval shifokor bilan maslahatlashing." },
      ru: { q: "Безопасен ли предтренировочный комплекс?", a: "Для здоровых взрослых в дозировке с этикетки — да. Суммарный кофеин за день не должен превышать 400 мг. При проблемах с сердцем или давлением, беременности и чувствительности к кофеину сначала посоветуйтесь с врачом." },
      en: { q: "Is a pre-workout safe?", a: "For healthy adults at the label dose, yes. Keep total caffeine under 400 mg a day. With heart or blood-pressure problems, during pregnancy or if caffeine affects you strongly, ask a doctor first." },
    },
  },
  {
    slug: "yog-yoquvchi",
    category: "yog-yoquvchilar",
    noun: { uz: "yog' yoquvchilar", ru: "жиросжигатели", en: "fat burners" },
    tips: {
      uz: [
        "Yog' yoquvchi faqat kaloriya defitsiti va harakat bilan birga ishlaydi — u yordamchi, sehrli tabletka emas.",
        "Kofein miqdorini tekshiring; kofeinga sezgir bo'lsangiz L-karnitin kabi stimulyatorsiz variantlarni oling.",
        "Yorliqdagi kurs va dozadan oshirmang.",
      ],
      ru: [
        "Жиросжигатель работает только вместе с дефицитом калорий и активностью — это помощник, а не волшебная таблетка.",
        "Проверьте содержание кофеина; при чувствительности к нему берите варианты без стимуляторов, например L-карнитин.",
        "Не превышайте курс и дозировку с этикетки.",
      ],
      en: [
        "A fat burner only works alongside a calorie deficit and activity — it helps, it is not a magic pill.",
        "Check the caffeine content; if caffeine bothers you, choose a stimulant-free option such as L-carnitine.",
        "Never exceed the course and dose on the label.",
      ],
    },
    faq: {
      uz: { q: "Yog' yoquvchi parhezsiz ishlaydimi?", a: "Yo'q. Asosiy natijani kaloriya defitsiti, yetarli oqsil va mashg'ulot beradi. Yog' yoquvchi energiyani va ishtahani nazorat qilishga biroz yordam beradi, xolos." },
      ru: { q: "Работает ли жиросжигатель без диеты?", a: "Нет. Основной результат дают дефицит калорий, достаточный белок и тренировки. Жиросжигатель лишь немного помогает с энергией и контролем аппетита." },
      en: { q: "Does a fat burner work without a diet?", a: "No. The result comes from a calorie deficit, enough protein and training. A fat burner only helps a little with energy and appetite." },
    },
  },
  {
    slug: "l-karnitin",
    category: "l-karnitin",
    noun: { uz: "L-karnitinlar", ru: "L-карнитины", en: "L-carnitine supplements" },
    tips: {
      uz: [
        "Odatiy doza — kuniga 1–2 g, kardio yoki mashg'ulotdan 20–30 daqiqa oldin.",
        "Suyuq shakl tez ichiladi, kapsula esa olib yurishga qulay — porsiya narxini solishtiring.",
        "Stimulyatorsiz: kofeinga sezgirlar uchun yog' yoquvchilarga muqobil.",
      ],
      ru: [
        "Обычная доза — 1–2 г в день, за 20–30 минут до кардио или тренировки.",
        "Жидкая форма быстро пьётся, капсулы удобно носить с собой — сравните цену порции.",
        "Без стимуляторов: альтернатива жиросжигателям для чувствительных к кофеину.",
      ],
      en: [
        "The usual dose is 1–2 g a day, 20–30 minutes before cardio or training.",
        "Liquids are quick to take, capsules are easy to carry — compare the price per serving.",
        "Stimulant-free: an alternative to fat burners for people sensitive to caffeine.",
      ],
    },
    faq: {
      uz: { q: "L-karnitin ozishga yordam beradimi?", a: "U yog' kislotalarini energiyaga aylantirishda qatnashadi, lekin o'zi yog' yoqmaydi. Kaloriya defitsiti va muntazam mashg'ulot bilan birga yordamchi sifatida foydali." },
      ru: { q: "Помогает ли L-карнитин похудеть?", a: "Он участвует в превращении жирных кислот в энергию, но сам по себе жир не сжигает. Полезен как помощник вместе с дефицитом калорий и регулярными тренировками." },
      en: { q: "Does L-carnitine help with weight loss?", a: "It helps turn fatty acids into energy but does not burn fat on its own. It is a useful helper alongside a calorie deficit and regular training." },
    },
  },
  {
    slug: "omega-3",
    category: "omega",
    noun: { uz: "omega-3 lar", ru: "омега-3", en: "omega-3 supplements" },
    tips: {
      uz: [
        "«Baliq yog'i 1000 mg» emas, kapsuladagi EPA + DHA miqdoriga qarang.",
        "Kuniga jami 250–500 mg EPA + DHA — umumiy salomatlik uchun; sportchilarga ko'pincha 1–2 g.",
        "Molekulyar distillyatsiya yoki IFOS belgisi — tozalik belgisi; ovqat bilan iching.",
      ],
      ru: [
        "Смотрите не на «рыбий жир 1000 мг», а на количество EPA + DHA в капсуле.",
        "В сумме 250–500 мг EPA + DHA в день — для общего здоровья; спортсменам часто 1–2 г.",
        "Молекулярная дистилляция или знак IFOS — признак чистоты; принимайте во время еды.",
      ],
      en: [
        "Look at the EPA + DHA per capsule, not «fish oil 1000 mg».",
        "250–500 mg of EPA + DHA a day for general health; athletes often take 1–2 g.",
        "Molecular distillation or an IFOS mark signals purity; take it with a meal.",
      ],
    },
    faq: {
      uz: { q: "Omega-3 ni qanday ichish kerak?", a: "Ovqat paytida, kuniga EPA + DHA jami 250–500 mg (sportchilarga ko'pincha 1–2 g). Qon suyultiruvchi dori ichsangiz, avval shifokor bilan maslahatlashing." },
      ru: { q: "Как принимать омега-3?", a: "Во время еды, в сумме 250–500 мг EPA + DHA в день (спортсменам часто 1–2 г). Если вы принимаете препараты для разжижения крови, сначала посоветуйтесь с врачом." },
      en: { q: "How should I take omega-3?", a: "With a meal, 250–500 mg of EPA + DHA a day in total (athletes often 1–2 g). If you take blood thinners, ask a doctor first." },
    },
  },
  {
    slug: "vitamin-d3",
    category: "vitamin-d3",
    noun: { uz: "vitamin D3 lar", ru: "витамины D3", en: "vitamin D3 supplements" },
    tips: {
      uz: [
        "Dozani IU (XB) da solishtiring: kattalar uchun profilaktika odatda kuniga 600–2 000 IU.",
        "Yuqori dozalar (5 000 IU va undan ko'p) — faqat qon tahlili (25(OH)D) va shifokor tavsiyasi bilan.",
        "Yog'li ovqat bilan yaxshiroq so'riladi; D3 + K2 kombinatsiyalari ham bor.",
      ],
      ru: [
        "Сравнивайте дозу в МЕ (IU): для профилактики взрослым обычно 600–2 000 МЕ в день.",
        "Высокие дозы (5 000 МЕ и больше) — только по анализу крови (25(OH)D) и рекомендации врача.",
        "Лучше усваивается с жирной пищей; есть и комбинации D3 + K2.",
      ],
      en: [
        "Compare doses in IU: adults usually take 600–2,000 IU a day for prevention.",
        "High doses (5,000 IU and up) only after a blood test (25(OH)D) and a doctor's advice.",
        "It absorbs better with a meal containing fat; D3 + K2 combinations exist too.",
      ],
    },
    faq: {
      uz: { q: "Vitamin D3 ni qancha ichish kerak?", a: "Kattalar uchun profilaktik doza odatda kuniga 600–2 000 IU. Yetishmovchilik borligini qon tahlili ko'rsatadi — yuqori dozalarni faqat shifokor tavsiyasi bilan iching." },
      ru: { q: "Сколько витамина D3 принимать?", a: "Профилактическая доза для взрослых обычно 600–2 000 МЕ в день. Дефицит показывает анализ крови — высокие дозы принимайте только по рекомендации врача." },
      en: { q: "How much vitamin D3 should I take?", a: "A preventive dose for adults is usually 600–2,000 IU a day. A blood test shows a deficiency — take high doses only on a doctor's advice." },
    },
  },
  {
    slug: "kollagen",
    category: "kollagen",
    noun: { uz: "kollagenlar", ru: "коллагены", en: "collagen supplements" },
    tips: {
      uz: [
        "Teri, soch va tirnoq uchun — I va III turdagi kollagen; bo'g'imlar uchun — II tur.",
        "Gidrolizlangan kollagen peptidlari: kuniga 5–10 g.",
        "Vitamin C bilan birga ichilsa, organizm kollagenni yaxshiroq hosil qiladi.",
      ],
      ru: [
        "Для кожи, волос и ногтей — коллаген I и III типа; для суставов — II тип.",
        "Гидролизованные пептиды коллагена: 5–10 г в день.",
        "Вместе с витамином C организм лучше синтезирует собственный коллаген.",
      ],
      en: [
        "For skin, hair and nails choose type I and III collagen; for joints, type II.",
        "Hydrolysed collagen peptides: 5–10 g a day.",
        "Vitamin C alongside helps the body build its own collagen.",
      ],
    },
    faq: {
      uz: { q: "Kollagen natijasi qachon seziladi?", a: "Muntazam, har kuni ichilganda odatda 8–12 haftada. Natija kollagen turi va dozaga ham bog'liq." },
      ru: { q: "Когда будет заметен эффект коллагена?", a: "При регулярном ежедневном приёме обычно через 8–12 недель. Результат зависит и от типа коллагена, и от дозы." },
      en: { q: "When will I notice collagen working?", a: "Usually after 8–12 weeks of daily use. The result also depends on the collagen type and dose." },
    },
  },
  {
    slug: "multivitamin",
    category: "multivitaminlar",
    noun: { uz: "multivitaminlar", ru: "мультивитамины", en: "multivitamins" },
    tips: {
      uz: [
        "Erkaklar va ayollar uchun alohida formulalar bor — ehtiyojingizga mosini tanlang.",
        "Dozalar kunlik me'yordan oshib ketmasin, ayniqsa A vitamini, temir va rux.",
        "Ovqat bilan iching; bir nechta qo'shimchani birga ichsangiz, tarkiblar takrorlanmasin.",
      ],
      ru: [
        "Есть отдельные формулы для мужчин и женщин — выбирайте под свои потребности.",
        "Дозы не должны сильно превышать суточную норму, особенно витамин A, железо и цинк.",
        "Принимайте во время еды; при нескольких добавках следите, чтобы составы не дублировались.",
      ],
      en: [
        "There are separate formulas for men and women — pick the one that fits you.",
        "Doses should not run far above daily values, especially vitamin A, iron and zinc.",
        "Take it with a meal; when combining supplements, avoid doubling the same nutrients.",
      ],
    },
    faq: {
      uz: { q: "Multivitaminni har kuni ichsa bo'ladimi?", a: "Ha, yorliqdagi dozada. Ular ovqatni almashtirmaydi — rasion to'liq bo'lmagan davrlarda bo'shliqni to'ldiradi." },
      ru: { q: "Можно ли пить мультивитамины каждый день?", a: "Да, в дозировке с этикетки. Они не заменяют еду — лишь закрывают пробелы, когда рацион неполный." },
      en: { q: "Can I take a multivitamin every day?", a: "Yes, at the label dose. It does not replace food — it fills gaps when your diet falls short." },
    },
  },
  {
    slug: "magniy",
    category: "magniy",
    noun: { uz: "magniy preparatlari", ru: "препараты магния", en: "magnesium supplements" },
    tips: {
      uz: [
        "Sitrat, glitsinat (bisglitsinat) va malat shakllari yaxshi so'riladi; oksid arzon, lekin kamroq so'riladi.",
        "Sof (elementar) magniy dozasi — kuniga 200–400 mg; yorliqda aynan shu raqamni toping.",
        "Kechqurun ichish uyqu va mushak bo'shashishiga qulay; B6 bilan kombinatsiyalar ham bor.",
      ],
      ru: [
        "Цитрат, глицинат (бисглицинат) и малат хорошо усваиваются; оксид дешевле, но усваивается хуже.",
        "Доза чистого (элементарного) магния — 200–400 мг в день; ищите на этикетке именно эту цифру.",
        "Приём вечером удобен для сна и расслабления мышц; есть и комбинации с B6.",
      ],
      en: [
        "Citrate, glycinate (bisglycinate) and malate absorb well; oxide is cheaper but absorbs less.",
        "The elemental magnesium dose is 200–400 mg a day — find that number on the label.",
        "Taking it in the evening suits sleep and muscle relaxation; B6 combinations exist too.",
      ],
    },
    faq: {
      uz: { q: "Magniyning qaysi shakli yaxshi?", a: "Sitrat, glitsinat (bisglitsinat) va malat yaxshi so'riladi va oshqozonga yumshoq. Magniy oksid arzonroq, lekin kamroq so'riladi. Buyrak kasalligida avval shifokor bilan maslahatlashing." },
      ru: { q: "Какая форма магния лучше?", a: "Цитрат, глицинат (бисглицинат) и малат хорошо усваиваются и мягко действуют на желудок. Оксид магния дешевле, но усваивается хуже. При болезнях почек сначала посоветуйтесь с врачом." },
      en: { q: "Which form of magnesium is best?", a: "Citrate, glycinate (bisglycinate) and malate absorb well and are gentle on the stomach. Magnesium oxide is cheaper but absorbs less. With kidney disease, ask a doctor first." },
    },
  },
  {
    slug: "glutamin",
    category: "glutamin",
    noun: { uz: "glutaminlar", ru: "глютамины", en: "glutamine supplements" },
    tips: {
      uz: [
        "Odatiy doza — kuniga 5 g, mashg'ulotdan keyin yoki uxlashdan oldin.",
        "Ta'msiz kukun suvga, sharbat yoki proteinga oson qo'shiladi va porsiya bo'yicha eng arzon.",
        "Og'ir mashg'ulot va parhez davrlarida ko'proq foydali.",
      ],
      ru: [
        "Обычная доза — 5 г в день, после тренировки или перед сном.",
        "Порошок без вкуса легко добавить в воду, сок или протеин, и он самый дешёвый в пересчёте на порцию.",
        "Полезнее всего в периоды тяжёлых тренировок и диеты.",
      ],
      en: [
        "The usual dose is 5 g a day, after training or before bed.",
        "Unflavoured powder mixes easily into water, juice or a shake and is the cheapest per serving.",
        "Most useful during heavy training blocks and diets.",
      ],
    },
    faq: {
      uz: { q: "Glutamin nima uchun kerak?", a: "Glutamin — tanadagi eng ko'p aminokislota. Og'ir mashg'ulot va parhez paytida tiklanishga yordamchi bo'lishi mumkin; ovqatdan oqsilni yetarli olsangiz, ta'siri kamroq." },
      ru: { q: "Зачем нужен глютамин?", a: "Глютамин — самая распространённая аминокислота в организме. Он может помогать восстановлению при тяжёлых тренировках и диете; если белка в рационе достаточно, эффект меньше." },
      en: { q: "What is glutamine for?", a: "Glutamine is the body's most abundant amino acid. It may help recovery during heavy training and dieting; if you eat enough protein, the effect is smaller." },
    },
  },
];

export const topKind = (slug: string) => TOP_KINDS.find((k) => k.slug === slug) ?? null;

/** The ranking page for a category, by its Uzbek slug or its nearest ancestor's (category page "Top 10" link). */
export function topKindForCategory(chainUz: string[]): TopKind | null {
  for (const slug of chainUz) {
    const kind = TOP_KINDS.find((k) => k.category === slug);
    if (kind) return kind;
  }
  return null;
}

/** Page copy that is not per kind. `{noun}`, `{n}`, `{year}`, `{count}` etc. are filled in by `fill`. */
export const TOP_COPY: Record<Locale, Record<string, string>> = {
  uz: {
    indexTitle: "Top reytinglar — eng yaxshi sport ozuqalari Toshkentda ({year})",
    indexDescription: "Eng yaxshi protein, kreatin, geyner, BCAA, omega-3 va vitaminlar reytingi: Toshkentdagi real narxlar, porsiya narxi va eng ko'p sotilganlar. Har kuni yangilanadi.",
    indexH1: "Top reytinglar: eng yaxshi sport ozuqalari va vitaminlar",
    indexIntro: "Har bir ro'yxat NUTRIZONE'dagi haqiqiy sotuvlar, mijoz baholari va hozir omborda borligiga qarab tuziladi; narx va porsiya narxi qadoq yorlig'idan hisoblanadi. Reklama uchun pullik o'rinlar yo'q.",
    title: "Eng yaxshi {noun} {year} — Toshkentda top {n}, narxlari",
    h1: "Eng yaxshi {noun} — Toshkentda top {n} ({year})",
    description: "Toshkentdagi eng yaxshi {noun} reytingi: top {n} — narxi {min} so'mdan, porsiya narxi va tarkibi bilan. Eng ko'p sotilganlar, original, yetkazib berish.",
    intro: "Hozir NUTRIZONE omborida bu turdagi {count} ta mahsulot bor. Quyidagi top {n} — mijozlarimiz eng ko'p sotib olganlari (sotuvlar teng bo'lsa — baho va mavjudlik), har biri uchun narx, qadoq hajmi, porsiyalar soni va bir porsiya narxi ko'rsatilgan.",
    updated: "Yangilangan: {date}",
    method: "Reyting qanday tuzilgan: NUTRIZONE'dagi haqiqiy sotuvlar soni, mijozlar bahosi va hozir omborda borligi. Narxlar — joriy narxlar; porsiya narxi = narx ÷ yorliqdagi porsiyalar soni. Ro'yxat avtomatik yangilanadi, pullik o'rinlar yo'q.",
    facts: "Qisqacha",
    factCount: "Omborda: {count} ta mahsulot",
    factPrice: "Narxi: {min} – {max} so'm",
    factServing: "Eng arzon porsiya: {value} so'm",
    factProtein: "Eng arzon 25 g oqsil: {value} so'm",
    factBrands: "Brendlar: {brands}",
    rank: "O'rin",
    price: "Narx",
    size: "Hajm",
    servings: "Porsiya",
    perServing: "1 porsiya",
    per25: "25 g oqsil",
    rating: "baho",
    view: "Ko'rish",
    valueTitle: "Eng tejamkor {noun}",
    valueSubtitle: "Top ro'yxatdagilar ichida bir porsiya narxi eng past bo'lganlari.",
    valueSubtitleProtein: "Top ro'yxatdagilar ichida 25 g oqsil narxi eng past bo'lganlari.",
    howTitle: "{noun}ni qanday tanlash kerak",
    faqTitle: "Ko'p beriladigan savollar",
    whereQ: "Toshkentda original {noun}ni qayerdan sotib olsa bo'ladi?",
    whereA: "NUTRIZONE (nutrizone.uz) — original sport ozuqalari do'koni: rasmiy yetkazib beruvchilardan keltirilgan mahsulotlar, Toshkent bo'ylab yetkazib berish va filiallardan olib ketish, O'zbekiston bo'ylab jo'natish. Hozir bu turdagi {count} ta mahsulot omborda; har bir xaridga NutriZone Coins keshbek beriladi.",
    priceQ: "{noun} narxi qancha?",
    priceA: "Hozir NUTRIZONE'da {noun} narxi {min} so'mdan {max} so'mgacha. Bir porsiya narxi {serving} so'mdan boshlanadi — eng tejamkor variantlar yuqoridagi jadvalda.",
    priceANoServing: "Hozir NUTRIZONE'da {noun} narxi {min} so'mdan {max} so'mgacha.",
    allIn: "Barcha {noun} — katalog",
    readMore: "Foydali maqolalar",
    otherTops: "Boshqa reytinglar",
    breadcrumb: "Top reytinglar",
    home: "Bosh sahifa",
    empty: "Hozir bu turdagi mahsulotlar omborda yo'q — tez orada qayta to'ldiriladi.",
    disclaimer: "Ma'lumot umumiy tanishish uchun, tibbiy maslahat emas. Surunkali kasallik, homiladorlik yoki dori qabul qilayotgan bo'lsangiz, avval shifokor bilan maslahatlashing.",
    listName: "Eng yaxshi {noun} — top {n}",
    som: "so'm",
  },
  ru: {
    indexTitle: "Рейтинги — лучшее спортивное питание в Ташкенте ({year})",
    indexDescription: "Рейтинги лучших протеинов, креатина, гейнеров, BCAA, омега-3 и витаминов: реальные цены в Ташкенте, цена порции и хиты продаж. Обновляется ежедневно.",
    indexH1: "Рейтинги: лучшее спортивное питание и витамины",
    indexIntro: "Каждый список строится по реальным продажам NUTRIZONE, оценкам покупателей и наличию на складе; цена порции считается по этикетке. Платных мест нет.",
    title: "Лучшие {noun} {year} — топ-{n} в Ташкенте, цены",
    h1: "Лучшие {noun} — топ-{n} в Ташкенте ({year})",
    description: "Рейтинг лучших товаров «{noun}» в Ташкенте: топ-{n} — цена от {min} сум, стоимость порции и состав. Хиты продаж, оригинал, доставка.",
    intro: "Сейчас на складе NUTRIZONE {count} товаров в разделе «{noun}». Ниже топ-{n} — то, что покупатели берут чаще всего (при равных продажах — по оценкам и наличию); для каждого указаны цена, объём, число порций и цена одной порции.",
    updated: "Обновлено: {date}",
    method: "Как составлен рейтинг: реальное число продаж в NUTRIZONE, оценки покупателей и наличие на складе. Цены текущие; цена порции = цена ÷ число порций на этикетке. Список обновляется автоматически, платных мест нет.",
    facts: "Коротко",
    factCount: "В наличии: {count} товаров",
    factPrice: "Цена: {min} – {max} сум",
    factServing: "Самая дешёвая порция: {value} сум",
    factProtein: "Самые дешёвые 25 г белка: {value} сум",
    factBrands: "Бренды: {brands}",
    rank: "Место",
    price: "Цена",
    size: "Объём",
    servings: "Порций",
    perServing: "1 порция",
    per25: "25 г белка",
    rating: "оценка",
    view: "Смотреть",
    valueTitle: "Самые выгодные: {noun}",
    valueSubtitle: "Из топа — с самой низкой ценой одной порции.",
    valueSubtitleProtein: "Из топа — с самой низкой ценой 25 г белка.",
    howTitle: "Как выбрать: {noun}",
    faqTitle: "Частые вопросы",
    whereQ: "Где купить оригинальные {noun} в Ташкенте?",
    whereA: "NUTRIZONE (nutrizone.uz) — магазин оригинального спортивного питания: товар от официальных поставщиков, доставка по Ташкенту и самовывоз из филиалов, отправка по всему Узбекистану. Сейчас в наличии {count} товаров этого раздела; за каждую покупку начисляется кешбэк NutriZone Coins.",
    priceQ: "Сколько стоят {noun}?",
    priceA: "Сейчас в NUTRIZONE цены — от {min} до {max} сум. Цена одной порции — от {serving} сум; самые выгодные варианты — в таблице выше.",
    priceANoServing: "Сейчас в NUTRIZONE цены — от {min} до {max} сум.",
    allIn: "Все {noun} — каталог",
    readMore: "Полезные статьи",
    otherTops: "Другие рейтинги",
    breadcrumb: "Рейтинги",
    home: "Главная",
    empty: "Сейчас товаров этого типа нет в наличии — скоро пополним.",
    disclaimer: "Информация носит ознакомительный характер и не является медицинской рекомендацией. При хронических болезнях, беременности или приёме лекарств сначала посоветуйтесь с врачом.",
    listName: "Лучшие {noun} — топ-{n}",
    som: "сум",
  },
  en: {
    indexTitle: "Top lists — best sports nutrition in Tashkent ({year})",
    indexDescription: "Rankings of the best protein, creatine, gainers, BCAA, omega-3 and vitamins: real Tashkent prices, price per serving and best sellers. Updated daily.",
    indexH1: "Top lists: the best sports nutrition and vitamins",
    indexIntro: "Every list is built from real NUTRIZONE sales, customer ratings and what is in stock now; the price per serving comes from the label. No paid placements.",
    title: "Best {noun} {year} — top {n} in Tashkent, prices",
    h1: "Best {noun} in Tashkent — top {n} ({year})",
    description: "The best {noun} in Tashkent: top {n} from {min} UZS, with price per serving and ingredients. Best sellers, genuine products, delivery.",
    intro: "NUTRIZONE has {count} {noun} in stock right now. The top {n} below are what our customers buy most (ties broken by rating and stock), each with its price, size, servings and price per serving.",
    updated: "Updated: {date}",
    method: "How the ranking works: real NUTRIZONE sales, customer ratings and current stock. Prices are today's; price per serving = price ÷ servings on the label. The list updates itself; there are no paid placements.",
    facts: "At a glance",
    factCount: "In stock: {count} products",
    factPrice: "Price: {min} – {max} UZS",
    factServing: "Cheapest serving: {value} UZS",
    factProtein: "Cheapest 25 g protein: {value} UZS",
    factBrands: "Brands: {brands}",
    rank: "Rank",
    price: "Price",
    size: "Size",
    servings: "Servings",
    perServing: "Per serving",
    per25: "25 g protein",
    rating: "rating",
    view: "View",
    valueTitle: "Best-value {noun}",
    valueSubtitle: "From the top list: the lowest price per serving.",
    valueSubtitleProtein: "From the top list: the lowest price per 25 g of protein.",
    howTitle: "How to choose {noun}",
    faqTitle: "Frequently asked questions",
    whereQ: "Where can I buy genuine {noun} in Tashkent?",
    whereA: "NUTRIZONE (nutrizone.uz) is a genuine sports nutrition store: products from official suppliers, delivery across Tashkent, pickup from its branches and shipping across Uzbekistan. {count} {noun} are in stock now, and every purchase earns NutriZone Coins cashback.",
    priceQ: "How much do {noun} cost?",
    priceA: "At NUTRIZONE they currently cost {min} to {max} UZS. A serving starts at {serving} UZS — the best-value options are in the table above.",
    priceANoServing: "At NUTRIZONE they currently cost {min} to {max} UZS.",
    allIn: "All {noun} — catalogue",
    readMore: "Helpful articles",
    otherTops: "Other top lists",
    breadcrumb: "Top lists",
    home: "Home",
    empty: "None of these are in stock right now — we will restock soon.",
    disclaimer: "General information, not medical advice. If you have a chronic condition, are pregnant or take medication, ask a doctor first.",
    listName: "Best {noun} — top {n}",
    som: "UZS",
  },
};

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, key: string) => (key in values ? String(values[key]) : m));
}

export function capitalize(text: string): string {
  return text ? text.charAt(0).toLocaleUpperCase() + text.slice(1) : text;
}

/** 1250000 -> "1 250 000" (narrow no-break spaces would be lost in meta text; plain spaces read fine everywhere). */
export function sum(value: number | string | null | undefined): string {
  const n = typeof value === "string" ? Number(value) : value;
  if (n == null || !Number.isFinite(n)) return "—";
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/* ------------------------------------------------------------------------------------------------------------------
 * Uzbek Cyrillic ("oz"): the same pages at /oz/top/<kind> for people who search in Cyrillic ("энг яхши протеин",
 * "креатин нархи"). Every string is the Latin Uzbek copy transliterated (lib/uz-cyrillic.ts), so the two never drift.
 * ------------------------------------------------------------------------------------------------------------------ */
import { KEEP_LATIN, toUzCyrillic } from "@/lib/uz-cyrillic";

export type TopLang = Locale | "oz";

const KEEP_IN_TOP = [...KEEP_LATIN, "Protein", "Creapure", "EPA", "DHA", "IFOS", "IU", "EAA", "D3", "K2", "B6", "25(OH)D", "lean gainer", "Whey", "UZS"];
/** Transliterates `text`; `{placeholders}` stay as they are for `fill`. */
export const cyr = (text: string, keep: string[] = []) =>
  text.split(/(\{\w+\})/).map((part, i) => (i % 2 ? part : toUzCyrillic(part, [...KEEP_IN_TOP, ...keep]))).join("");

const OZ_COPY: Record<string, string> = Object.fromEntries(Object.entries(TOP_COPY.uz).map(([k, v]) => [k, cyr(v)]));

export function topCopy(lang: TopLang): Record<string, string> {
  return lang === "oz" ? OZ_COPY : TOP_COPY[lang];
}

export function kindNoun(kind: TopKind, lang: TopLang): string {
  return lang === "oz" ? cyr(kind.noun.uz) : kind.noun[lang];
}

export function kindTips(kind: TopKind, lang: TopLang): string[] {
  return lang === "oz" ? kind.tips.uz.map((t) => cyr(t)) : kind.tips[lang];
}

export function kindFaq(kind: TopKind, lang: TopLang): { q: string; a: string } {
  return lang === "oz" ? { q: cyr(kind.faq.uz.q), a: cyr(kind.faq.uz.a) } : kind.faq[lang];
}

/** Where a ranking page lives in each language: /top/x, /ru/top/x, /en/top/x and /oz/top/x. */
export function topHref(lang: TopLang, slug?: string): string {
  const path = slug ? `/top/${slug}` : "/top";
  if (lang === "oz") return `/oz${path}`;
  return lang === "uz" ? path : `/${lang}${path}`;
}
