"use client";

import NextLink from "next/link";
import { useLocale } from "next-intl";
import type { ComponentProps } from "react";
import { localizeHref } from "@/i18n/config";

/**
 * next/link that keeps the page's language in the address: on /ru and /en pages an in-site href gets the prefix
 * (/ru/products/x), so crawlers -- which carry no language cookie -- follow Russian links to Russian pages instead of
 * a 308 to Uzbek. Uzbek pages and non-string hrefs are unchanged. See localizeHref.
 */
export default function Link({ href, ...rest }: ComponentProps<typeof NextLink>) {
  const locale = useLocale();
  return <NextLink href={typeof href === "string" ? localizeHref(href, locale) : href} {...rest} />;
}
