import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import CityView, { cityVars, loadCity } from "@/components/city/CityView";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/i18n/config";
import { cityCopy, cityHref, findCity } from "@/lib/city-pages";
import { capitalize, fill } from "@/lib/top-lists";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const city = findCity((await params).city);
  if (!city) return {};
  const lang = (await getLocale()) as Locale;
  const c = cityCopy(lang);
  const data = await loadCity(city, lang);
  const v = cityVars(city, lang, data);
  return pageMetadata({
    path: cityHref(city.slug),
    title: { absolute: capitalize(fill(c.title, v)) },
    description: capitalize(fill(data.branches.length ? c.description : c.descriptionNoBranch, v)),
  });
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const city = findCity((await params).city);
  if (!city) notFound();
  return <CityView city={city} lang={(await getLocale()) as Locale} />;
}
