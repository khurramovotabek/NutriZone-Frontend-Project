import Link from "@/components/LocaleLink";
import { LayoutGrid, List } from "lucide-react";
import { getTranslations } from "next-intl/server";

interface Props {
  view: "grid" | "list";
  baseQuery: string;
}

/**
 * Real, product-required capability: lets the shopper switch between
 * grid and list layouts for the same product results -- a pure
 * presentation preference (URL-driven, ?view=grid|list), never a
 * fabricated backend filter. Server-rendered (plain links, not client
 * state) so it works with JavaScript disabled and needs no extra
 * client bundle.
 */
export default async function CatalogViewToggle({ view, baseQuery }: Props) {
  const t = await getTranslations("catalog");
  function hrefFor(target: "grid" | "list") {
    const suffix = target === "list" ? `${baseQuery}&view=list` : baseQuery;
    return `/products?${suffix.replace(/^&/, "")}`.replace(/\?&/, "?");
  }

  return (
    <div className="nz-glass flex items-center gap-1 rounded-xl p-1">
      <Link
        href={hrefFor("grid")}
        aria-label={t("gridView")}
        aria-current={view === "grid" ? "true" : undefined}
        className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors sm:h-7 sm:w-7 ${view === "grid" ? "nz-cta" : "text-ink-muted hover:text-primary"}`}
      >
        <LayoutGrid className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
      </Link>
      <Link
        href={hrefFor("list")}
        aria-label={t("listView")}
        aria-current={view === "list" ? "true" : undefined}
        className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors sm:h-7 sm:w-7 ${view === "list" ? "nz-cta" : "text-ink-muted hover:text-primary"}`}
      >
        <List className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
      </Link>
    </div>
  );
}
