import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { CityIndexView } from "@/components/city/CityView";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/i18n/config";
import { cityCopy, cityHref } from "@/lib/city-pages";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const c = cityCopy(await getLocale());
  return pageMetadata({ path: cityHref(), title: { absolute: c.indexTitle }, description: c.indexDescription });
}

export default async function CitiesPage() {
  return <CityIndexView lang={(await getLocale()) as Locale} />;
}
