import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import TopView, { topVars } from "@/components/top/TopView";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/i18n/config";
import { fill, topCopy, topHref, topKind } from "@/lib/top-lists";
import { loadTop } from "@/lib/top-data";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ kind: string }> }): Promise<Metadata> {
  const { kind: slug } = await params;
  const kind = topKind(slug);
  if (!kind) return {};
  const locale = (await getLocale()) as Locale;
  const data = await loadTop(kind, locale).catch(() => null);
  const c = topCopy(locale);
  const v = topVars(kind, locale, data);
  const meta = await pageMetadata({
    path: `/top/${kind.slug}`,
    title: { absolute: fill(c.title, v) },
    description: fill(c.description, v),
    type: "article",
    noindex: !data || data.rows.length === 0,
  });
  // the Uzbek Cyrillic copy (/oz/top/<kind>) is a fourth language alternate
  return { ...meta, alternates: { ...meta.alternates, languages: { ...(meta.alternates?.languages ?? {}), "uz-Cyrl": topHref("oz", kind.slug) } } };
}

export default async function TopPage({ params }: { params: Promise<{ kind: string }> }) {
  const { kind: slug } = await params;
  const kind = topKind(slug);
  if (!kind) notFound();
  return <TopView kind={kind} lang={(await getLocale()) as Locale} />;
}
