"use client";

import Image from "next/image";
import { useBrand } from "@/components/BrandContext";
import { isNewYearEve, tashkentDate } from "@/lib/season";

/** A Santa hat tipped over the mark's top-left corner -- the N wears it through December, until the New Year. */
function SantaHat() {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 52" className="nz-santa-hat pointer-events-none absolute left-[4%] -top-[46%] z-10 w-[80%] drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.35)]">
      <defs>
        <linearGradient id="nz-hat-red" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f43f5e" />
          <stop offset="0.55" stopColor="#dc2626" />
          <stop offset="1" stopColor="#991b1b" />
        </linearGradient>
        <radialGradient id="nz-hat-fur" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e2e8f0" />
        </radialGradient>
      </defs>
      {/* the cap: a soft cone flopping to the right */}
      <path d="M10 40 C 14 22, 26 8, 44 6 C 52 5.5, 58 10, 57 17 C 51 13, 45 14, 42 19 C 40 25, 44 33, 48 40 Z" fill="url(#nz-hat-red)" />
      <path d="M18 30 C 24 18, 33 11, 43 9" stroke="rgba(255,255,255,0.28)" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {/* fur brim and pompom */}
      <rect x="5" y="37" width="48" height="11" rx="5.5" fill="url(#nz-hat-fur)" />
      <circle cx="56" cy="19" r="6" fill="url(#nz-hat-fur)" />
    </svg>
  );
}

/**
 * The brand's square mark: the uploaded logo when there is one, otherwise the brand's first letter
 * on the brand gradient. Size / radius come from `className`. The logo goes through next/image: the raw upload
 * (a 38 KB JPEG with no cache lifetime, on every page's header AND footer) became a few-KB WebP cached for good.
 * `alt=""` where the brand name is printed right next to it (footer) -- the same name twice is noise for screen readers.
 */
export default function BrandMark({ className = "h-8 w-8 rounded-xl text-sm", alt, festive = false }: { className?: string; alt?: string; festive?: boolean }) {
  const brand = useBrand();
  const mark = brand.logoUrl ? (
    <span className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-white ${className}`}>
      <Image src={brand.logoUrl} alt={alt ?? brand.name} fill sizes="56px" className="object-contain" />
    </span>
  ) : (
    <span className={`relative flex shrink-0 items-center justify-center overflow-hidden nz-cta font-black ${className}`}>{(brand.shortName || brand.name).trim().charAt(0).toUpperCase()}</span>
  );
  if (!festive || !isNewYearEve(tashkentDate().month)) return mark;
  return (
    <span className="relative inline-flex shrink-0">
      {mark}
      <SantaHat />
    </span>
  );
}
