"use client";

import Image from "next/image";
import { useBrand } from "@/components/BrandContext";

/**
 * The brand's square mark: the uploaded logo when there is one, otherwise the brand's first letter
 * on the brand gradient. Size / radius come from `className`. The logo goes through next/image: the raw upload
 * (a 38 KB JPEG with no cache lifetime, on every page's header AND footer) became a few-KB WebP cached for good.
 * `alt=""` where the brand name is printed right next to it (footer) -- the same name twice is noise for screen readers.
 */
export default function BrandMark({ className = "h-8 w-8 rounded-xl text-sm", alt }: { className?: string; alt?: string }) {
  const brand = useBrand();
  if (brand.logoUrl) {
    return (
      <span className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-white ${className}`}>
        <Image src={brand.logoUrl} alt={alt ?? brand.name} fill sizes="56px" className="object-contain" />
      </span>
    );
  }
  return <span className={`relative flex shrink-0 items-center justify-center overflow-hidden nz-cta font-black ${className}`}>{(brand.shortName || brand.name).trim().charAt(0).toUpperCase()}</span>;
}
