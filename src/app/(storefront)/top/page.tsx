import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import TopIndexView from "@/components/top/TopIndexView";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/i18n/config";
import { fill, topCopy, topHref } from "@/lib/top-lists";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const c = topCopy((await getLocale()) as Locale);
  const meta = await pageMetadata({ path: "/top", title: { absolute: fill(c.indexTitle, { year: new Date().getFullYear() }) }, description: c.indexDescription });
  return { ...meta, alternates: { ...meta.alternates, languages: { ...(meta.alternates?.languages ?? {}), "uz-Cyrl": topHref("oz") } } };
}

export default async function TopIndexPage() {
  return <TopIndexView lang={(await getLocale()) as Locale} />;
}
