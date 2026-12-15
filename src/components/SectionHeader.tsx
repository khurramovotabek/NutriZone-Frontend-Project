import Link from "@/components/LocaleLink";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

/**
 * The one reusable heading for every product rail/section (Featured,
 * Best Sellers, Related Products, ...) -- icon + title (+ optional
 * subtitle) on the left, a "View all" link with a subtle
 * hover-arrow-shift on the right. Every string is caller-supplied
 * (already-translated) rather than a new generic i18n key, since each
 * section already has its own distinct copy (e.g. home.bestSellers.viewAll)
 * -- this only standardizes the layout, never the wording.
 */
export default function SectionHeader({
  icon,
  title,
  subtitle,
  viewAllHref,
  viewAllLabel,
}: {
  icon?: ReactNode;
  /** Accepted for older callers but no longer shown: no kicker above every title keeps the page calm. */
  eyebrow?: string;
  title: string;
  subtitle?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
          {icon}
          {title}
        </h2>
        {/* phones: title only -- the explanation line is desktop-only, the cards speak for themselves */}
        {subtitle && <p className="mt-1 hidden line-clamp-2 text-sm text-ink-muted sm:block">{subtitle}</p>}
      </div>
      {viewAllHref && viewAllLabel && (
        <Link href={viewAllHref} className="group/viewall flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-primary/10 px-3 py-1.5 sm:min-h-0 text-[13px] font-semibold text-primary sm:bg-transparent sm:p-0 sm:text-sm transition-colors hover:brightness-110">
          {viewAllLabel}
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover/viewall:translate-x-0.5" strokeWidth={2} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
