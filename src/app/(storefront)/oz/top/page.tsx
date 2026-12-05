import type { Metadata } from "next";
import TopIndexView from "@/components/top/TopIndexView";
import { absoluteUrl } from "@/lib/site-url";
import { fill, topCopy, topHref } from "@/lib/top-lists";

/** /oz/top -- the ranking index in Uzbek Cyrillic (see /oz). */
export const revalidate = 3600;

function ozAlternates(slug?: string): Metadata["alternates"] {
  const path = slug ? `/top/${slug}` : "/top";
  return { canonical: topHref("oz", slug), languages: { "uz-Cyrl": topHref("oz", slug), uz: path, ru: `/ru${path}`, en: `/en${path}`, "x-default": path } };
}

export function generateMetadata(): Metadata {
  const c = topCopy("oz");
  const title = fill(c.indexTitle, { year: new Date().getFullYear() });
  return { title: { absolute: title }, description: c.indexDescription, alternates: ozAlternates(), openGraph: { title, description: c.indexDescription, url: absoluteUrl(topHref("oz")), siteName: "NUTRIZONE", locale: "uz_UZ", type: "website", images: [absoluteUrl("/og-image")] } };
}

export default function OzTopIndexPage() {
  return <TopIndexView lang="oz" />;
}
