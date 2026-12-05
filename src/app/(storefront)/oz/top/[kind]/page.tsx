import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TopView, { topVars } from "@/components/top/TopView";
import { absoluteUrl } from "@/lib/site-url";
import { fill, topCopy, topHref, topKind } from "@/lib/top-lists";
import { loadTop } from "@/lib/top-data";

/** /oz/top/<kind> -- a ranking page in Uzbek Cyrillic ("энг яхши протеинлар"), the Latin page's transliterated twin. */
export const revalidate = 3600;

function ozAlternates(slug?: string): Metadata["alternates"] {
  const path = slug ? `/top/${slug}` : "/top";
  return { canonical: topHref("oz", slug), languages: { "uz-Cyrl": topHref("oz", slug), uz: path, ru: `/ru${path}`, en: `/en${path}`, "x-default": path } };
}

export async function generateMetadata({ params }: { params: Promise<{ kind: string }> }): Promise<Metadata> {
  const { kind: slug } = await params;
  const kind = topKind(slug);
  if (!kind) return {};
  const data = await loadTop(kind, "uz").catch(() => null);
  const c = topCopy("oz");
  const v = topVars(kind, "oz", data);
  const title = fill(c.title, v);
  const description = fill(c.description, v);
  return {
    title: { absolute: title },
    description,
    alternates: ozAlternates(kind.slug),
    openGraph: { title, description, url: absoluteUrl(topHref("oz", kind.slug)), siteName: "NUTRIZONE", locale: "uz_UZ", type: "article", images: [absoluteUrl("/og-image")] },
    ...(!data || data.rows.length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function OzTopPage({ params }: { params: Promise<{ kind: string }> }) {
  const { kind: slug } = await params;
  const kind = topKind(slug);
  if (!kind) notFound();
  return <TopView kind={kind} lang="oz" />;
}
