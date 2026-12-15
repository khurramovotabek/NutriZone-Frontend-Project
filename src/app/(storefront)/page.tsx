import { Suspense } from "react";
import HomeSearch from "@/components/home/HomeSearch";
import Link from "@/components/LocaleLink";
import { ArrowRight, Send, Zap } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { getBanners, getBestSellers, getBrandNameMap, getProducts, type Banner } from "@/lib/api";
import { getPublicSiteSettings } from "@/lib/settings-api";
import { getBrand } from "@/lib/brand";
import SiteJsonLd from "@/components/SiteJsonLd";
import { Button } from "@/components/ui";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";
import ProductGrid from "@/components/ProductGrid";
import TrustBar from "@/components/TrustBar";
import HeroSlider from "@/components/HeroSlider";
import BlogSection from "@/components/BlogSection";
import BrandStrip from "@/components/home/BrandStrip";
import GoalsSection from "@/components/home/GoalsSection";
import ForYouSection from "@/components/home/ForYouSection";
import ReviewsWall from "@/components/home/ReviewsWall";
import TelegramSubscribe from "@/components/home/TelegramSubscribe";
import SocialFollow from "@/components/home/SocialFollow";
import LoyaltyBanner from "@/components/home/LoyaltyBanner";
import SignupGiftBannerServer from "@/components/loyalty/SignupGiftBannerServer";
import ProductShowcase, { type ShowcaseTab } from "@/components/home/ProductShowcase";
import SaleSection from "@/components/home/SaleSection";
import QuickNav from "@/components/home/QuickNav";
import CategoryRail from "@/components/home/CategoryRail";
import SeoIntro, { FAQ_KEYS } from "@/components/home/SeoIntro";
import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";
import { pageMetadata } from "@/lib/seo";

function ProductGridSkeleton() {
  return (
    <div className="mt-16">
      <ProductGrid>
        {Array.from({ length: 4 }, (_, i) => (
          <ProductCardSkeleton key={i} variant="featured" />
        ))}
      </ProductGrid>
    </div>
  );
}

/** Best sellers (real order data) + the newest catalogue products, as one tabbed showcase. */
async function Showcase() {
  const locale = await getLocale();
  const [best, latest, brandNames] = await Promise.all([
    getBestSellers(8, locale).then((r) => r.data).catch(() => []),
    getProducts({ pageSize: 8, locale }).then((r) => r.data).catch(() => []),
    getBrandNameMap().catch(() => ({}) as Record<string, string>),
  ]);
  const tabs: ShowcaseTab[] = [];
  if (best.length) tabs.push({ key: "bestSellers", products: best });
  if (latest.length) tabs.push({ key: "featured", products: latest });
  if (!tabs.length) return null;
  return <ProductShowcase tabs={tabs} brandNames={brandNames} />;
}

export async function generateMetadata(): Promise<Metadata> {
  const [t, { name }] = await Promise.all([getTranslations("seo"), getBrand()]);
  return pageMetadata({ path: "/", title: { absolute: t("homeTitle", { brand: name }) }, description: t("homeDescription") });
}

export default async function HomePage() {
  const t = await getTranslations("home");
  const tSeo = await getTranslations("seo");
  const locale = await getLocale();

  let banners: Banner[] = [];
  try {
    const result = await getBanners(locale);
    banners = result.data;
  } catch {
    banners = [];
  }
  const site = await getPublicSiteSettings().then((r) => r.data).catch(() => null);
  const telegram = site?.telegram_channel_url || (site?.telegram_username ? `https://t.me/${site.telegram_username.replace(/^@/, "")}` : null);

  const brand = await getBrand();

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-4 sm:pt-10">
      <SiteJsonLd
        name={brand.name}
        logoUrl={brand.logoUrl}
        site={site}
        telegramUrl={telegram}
        locale={locale as Locale}
        description={tSeo("homeDescription")}
        faq={FAQ_KEYS.map((k) => ({ q: tSeo(`faq.q${k}`), a: tSeo(`faq.a${k}`, { brand: brand.name }) }))}
      />
      <HomeSearch />
      {banners.length > 0 ? (
        <>
          {/* The slider's banner titles are h2s; the page's own subject is the h1 (read by screen readers and search engines). */}
          <h1 className="sr-only">{tSeo("homeTitle", { brand: brand.name })}</h1>
          <HeroSlider banners={banners} />
        </>
      ) : (
        <section className="nz-glass nz-glow relative overflow-hidden rounded-3xl px-6 py-14 sm:px-12 sm:py-20">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
            <Zap className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            {t("hero.eyebrow")}
          </div>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">{t("hero.title")}</h1>
          <p className="mt-4 max-w-xl text-base text-ink-muted sm:text-lg">{t("hero.subtitle")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/products">
              <Button variant="primary">{t("hero.cta")}</Button>
            </Link>
            <Link href="/products?sale=1">
              <Button variant="secondary">{t("hero.secondaryCta")}</Button>
            </Link>
          </div>
        </section>
      )}

      <Suspense fallback={null}>
        <QuickNav />
      </Suspense>

      <SignupGiftBannerServer className="mt-6" />

      <section className="mt-8">
        <TrustBar />
      </section>

      <Suspense fallback={null}>
        <SaleSection />
      </Suspense>

      <Suspense fallback={<ProductGridSkeleton />}>
        <Showcase />
      </Suspense>

      {/* Below the fold: each block skips style/layout/paint until it nears the screen (.nz-cv in globals.css) -- the home
          page is ~3 900 elements and a mid-range phone spent ~5 s laying them all out before it could respond. */}
      <div className="nz-cv">
        <Suspense fallback={null}>
          <ForYouSection />
        </Suspense>
      </div>

      <div className="nz-cv">
        <Suspense fallback={null}>
          <CategoryRail slug="proteinlar" tKey="protein" />
        </Suspense>
      </div>

      <div className="nz-cv">
        <Suspense fallback={null}>
          <CategoryRail slug="kreatin" tKey="creatine" />
        </Suspense>
      </div>

      <div className="nz-cv">
        <Suspense fallback={null}>
          <CategoryRail slug="geynerlar" tKey="gainer" />
        </Suspense>
      </div>

      <div className="nz-cv">
        <Suspense fallback={null}>
          <CategoryRail slug="pre-workout" tKey="preworkout" />
        </Suspense>
      </div>

      <div className="nz-cv">
        <Suspense fallback={null}>
          <GoalsSection />
        </Suspense>
      </div>

      <div className="nz-cv">
        <Suspense fallback={null}>
          <LoyaltyBanner />
        </Suspense>
      </div>

      <div className="nz-cv">
        <Suspense fallback={null}>
          <CategoryRail slug="aminokislotalar" tKey="amino" />
        </Suspense>
      </div>

      <div className="nz-cv">
        <Suspense fallback={null}>
          <CategoryRail slug="yog-yoquvchilar" tKey="fatburner" />
        </Suspense>
      </div>

      <div className="nz-cv">
        <Suspense fallback={null}>
          <CategoryRail slug="vitaminlar" tKey="vitamins" />
        </Suspense>
      </div>

      <div className="nz-cv">
        <Suspense fallback={null}>
          <BrandStrip />
        </Suspense>
      </div>

      <div className="nz-cv">
        <Suspense fallback={null}>
          <ReviewsWall />
        </Suspense>
      </div>

      <div className="nz-cv">
        <Suspense fallback={null}>
          <TelegramSubscribe />
        </Suspense>
      </div>

      <div className="nz-cv">
        <SocialFollow telegramUrl={site?.telegram_channel_url || null} instagramUrl={site?.instagram_url || null} />
      </div>

      <div className="nz-cv">
        <Suspense fallback={null}>
          <BlogSection />
        </Suspense>
      </div>

      <div className="nz-cv">
        <SeoIntro brand={brand.name} />
      </div>

      <section className="relative mt-16 overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-blue-600 to-indigo-700 px-6 py-12 text-center text-white shadow-2xl shadow-primary/25 sm:px-12 sm:py-16">
        <span aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-10 h-72 w-72 rounded-full bg-cyan-300/25 blur-3xl" />
        <div className="relative">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl">{t("finalCta.title")}</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-white/80 sm:text-base">{t("finalCta.subtitle")}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/products" className="group inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-extrabold text-primary shadow-lg transition-transform hover:-translate-y-0.5">
              {t("finalCta.cta")}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2.5} aria-hidden="true" />
            </Link>
            {telegram && (
              <a href={telegram} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur transition-colors hover:bg-white/20">
                <Send className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
                {t("finalCta.telegram")}
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
