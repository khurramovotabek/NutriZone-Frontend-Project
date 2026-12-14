import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";
import { PREFIXED_LOCALES } from "@/i18n/config";

const PRIVATE = ["/account", "/orders", "/checkout", "/cart", "/profile", "/wishlist", "/login", "/verify-otp", "/auto-login", "/tg", "/r/", "/compare"];

const SEARCH_ANSWER_BOTS = ["OAI-SearchBot", "PerplexityBot", "Perplexity-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "Google-Extended", "Applebot-Extended"];

/** Public catalog pages are crawlable in every language; personal, transactional and auth pages are not. */
export default function robots(): MetadataRoute.Robots {
  const disallow = ["/api/", ...PRIVATE, ...PREFIXED_LOCALES.flatMap((l) => PRIVATE.map((p) => `/${l}${p}`)), "/*?*sort=", "/*?*q="];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      // OAI-SearchBot is OpenAI's search crawler. ChatGPT-User is user-triggered and follows the default rule.
      // Search indexing and GPTBot's model-training crawl are separate choices; keep GPTBot's current public access
      // explicit so a later search-crawler change cannot accidentally change the training policy.
      { userAgent: SEARCH_ANSWER_BOTS, allow: ["/", "/llms.txt", "/llms-full.txt"], disallow },
      { userAgent: "GPTBot", allow: ["/", "/llms.txt", "/llms-full.txt"], disallow },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
