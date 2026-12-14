import { NextRequest, NextResponse } from "next/server";
import { clientIpFrom } from "@/lib/client-ip";
import { isSafeRedirectPath } from "@/lib/safe-redirect";
import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALE_HEADER, SCRIPT_HEADER, splitLocalePath } from "@/i18n/config";
import { EMBED_COOKIE, cookieAttrs } from "@/lib/cookie-policy";

/**
 * Two jobs, both UX conveniences (the Django backend stays the only security authority):
 *
 * 1. Silent session refresh. The access cookie lives 15 minutes; the refresh cookie 30 days. When the
 *    access cookie is gone but a refresh cookie is present, exchange it here -- before any page or Route
 *    Handler runs -- and hand the new tokens to both the downstream request and the browser. Without this,
 *    every API call after 15 minutes answered 401 and customers saw "please log in" mid-checkout.
 *    The backend rotates refresh tokens and treats re-use as theft (revoking the session), so concurrent
 *    requests carrying the same refresh token share ONE exchange (in-flight + short-lived result cache).
 *    That cache is per process; with several pm2 cluster workers the backend's 30 s refresh grace window
 *    (apps/identity/infrastructure/refresh_grace.py) hands the same new pair to a second worker instead.
 * 2. Redirects: protected pages → /login?next=… without a session; /login → `next` with one.
 * 3. Language addresses: /ru/… and /en/… are served by the same pages as the plain (Uzbek) path -- the
 *    language is passed on in LOCALE_HEADER (src/i18n/config.ts) and next.config.ts strips the prefix, so
 *    each language has its own indexable URL. The visitor's language cookie follows the address they opened.
 *    /uz/… is not an address of its own: it redirects (308) to the plain path and sets the Uzbek cookie.
 */
// /checkout is open: guests order with a name + phone (one-page checkout, /api/checkout/guest)
const PROTECTED_PREFIXES = ["/account", "/profile", "/orders"];
const GUEST_ONLY_PREFIXES = ["/login", "/verify-otp"];
const ACCESS_COOKIE = "nz_access_token";
const REFRESH_COOKIE = "nz_refresh_token";
// The cookies that make nginx pass a page straight to Next.js (docker/nginx host-nginx-tune.sh $nz_page_cookie_skip).
const PERSONAL_COOKIES = [ACCESS_COOKIE, REFRESH_COOKIE, "nz_cart_code", "nz_cart_token", EMBED_COOKIE, "nz_ref"];
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

type Tokens = { access_token: string; refresh_token: string };
type Exchange = { tokens: Tokens | null; at: number };

// Keyed by the refresh token being exchanged. Results are kept briefly so requests that were already in
// flight with the old cookie (parallel fetches on one page) reuse the same new pair instead of re-using the old token.
const exchanges = new Map<string, Promise<Exchange>>();
const RESULT_TTL_MS = 30_000;

function exchange(refreshToken: string, ip: string | null): Promise<Exchange> {
  const cached = exchanges.get(refreshToken);
  if (cached) return cached;
  const job = fetch(`${API_BASE_URL}/api/v1/identity/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(ip ? { "X-Forwarded-For": ip } : {}) },
    body: JSON.stringify({ refresh_token: refreshToken }),
    cache: "no-store",
  })
    .then(async (res) => {
      const body = await res.json().catch(() => null);
      const data = body?.data;
      return { tokens: res.ok && data?.access_token && data?.refresh_token ? { access_token: data.access_token, refresh_token: data.refresh_token } : null, at: Date.now() };
    })
    // Network trouble is not a verdict on the session: don't cache it, the next request tries again.
    .catch(() => {
      exchanges.delete(refreshToken);
      return { tokens: null, at: -1 };
    });
  exchanges.set(refreshToken, job);
  job.then((r) => {
    if (r.at < 0) return;
    setTimeout(() => exchanges.delete(refreshToken), RESULT_TTL_MS);
  });
  return job;
}

const LANG_SYNC_COOKIE = "nz_lang_sync";
const SYNC_LOCALES = new Set(["uz", "ru", "en"]);

/** PATCH the customer's profile language; false on any failure (tried again on the next page). */
async function syncLanguage(accessToken: string, language: string, ip: string | null): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/identity/users/me`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}`, "X-Client-Locale": language, ...(ip ? { "X-Forwarded-For": ip } : {}) },
      body: JSON.stringify({ language }),
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function proxy(req: NextRequest) {
  // Uzbek lives at the plain path; /uz and /uz/… (typed, or linked from outside) go there for good, in Uzbek.
  const uzPath = /^\/uz(\/.*)?$/.exec(req.nextUrl.pathname);
  if (uzPath) {
    const target = req.nextUrl.clone();
    target.pathname = uzPath[1] || "/";
    const response = NextResponse.redirect(target, 308);
    response.cookies.set(LOCALE_COOKIE, DEFAULT_LOCALE, { ...cookieAttrs(req.cookies.get(EMBED_COOKIE)?.value === "1"), path: "/", maxAge: 60 * 60 * 24 * 365 });
    return response;
  }
  const { locale: pathLocale, path: pathname } = splitLocalePath(req.nextUrl.pathname);
  const pass = () => {
    // The language header is ours alone: set from the address, never passed on from a client.
    const headers = new Headers(req.headers);
    // /oz pages are Uzbek in Cyrillic script: Uzbek chrome whatever the cookie says, and <html lang="uz-Cyrl">
    const cyrillic = /^\/oz(?:\/|$)/.test(req.nextUrl.pathname);
    if (pathLocale) headers.set(LOCALE_HEADER, pathLocale);
    else if (cyrillic) headers.set(LOCALE_HEADER, DEFAULT_LOCALE);
    else headers.delete(LOCALE_HEADER);
    if (cyrillic) headers.set(SCRIPT_HEADER, "Cyrl");
    else headers.delete(SCRIPT_HEADER);
    // next.config.ts rewrites /ru/x → /x after this; only the language travels from here.
    return NextResponse.next({ request: { headers } });
  };
  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value;
  let fresh: Tokens | null = null;
  let dropSession = false;

  if (!req.cookies.has(ACCESS_COOKIE) && refreshToken) {
    const result = await exchange(refreshToken, clientIpFrom(req.headers));
    fresh = result.tokens;
    dropSession = !fresh && result.at >= 0; // the backend refused the refresh token: it's dead
  }

  const hasSession = Boolean(fresh) || (!dropSession && (req.cookies.has(ACCESS_COOKIE) || req.cookies.has(REFRESH_COOKIE)));

  let response: NextResponse;
  if (PROTECTED_PREFIXES.some((p) => pathname.startsWith(p)) && !hasSession) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", req.nextUrl.pathname);
    response = NextResponse.redirect(loginUrl);
  } else if (GUEST_ONLY_PREFIXES.some((p) => pathname.startsWith(p)) && hasSession && pathname !== "/verify-otp" && req.nextUrl.searchParams.get("claim") !== "1") {
    // (?claim=1: a guest-order account -- name + phone typed at checkout -- signing in properly to unlock cashback)
    // An already-signed-in visitor opening /login?next=/checkout goes straight to that (safe) destination.
    const next = req.nextUrl.searchParams.get("next");
    response = NextResponse.redirect(new URL(isSafeRedirectPath(next) ? next : "/", req.url));
  } else if (fresh) {
    // Downstream (page / Route Handler) must see the new access token on THIS request already.
    req.cookies.set(ACCESS_COOKIE, fresh.access_token);
    req.cookies.set(REFRESH_COOKIE, fresh.refresh_token);
    response = pass();
  } else if (dropSession) {
    req.cookies.delete(REFRESH_COOKIE);
    response = pass();
  } else {
    response = pass();
  }
  // Lax on the website, partitioned inside the Telegram Web Mini App iframe (cookie-policy.ts)
  const attrs = cookieAttrs(req.cookies.get(EMBED_COOKIE)?.value === "1");
  // A first-time anonymous visitor (every crawler) gets the language cookie from LOCALE_BOOT_SCRIPT in the browser
  // instead: a Set-Cookie here would keep the nginx page cache from ever storing a /ru or /en page.
  const anonymousFirstVisit = !req.cookies.has(LOCALE_COOKIE) && !PERSONAL_COOKIES.some((c) => req.cookies.has(c));
  if (pathLocale && !anonymousFirstVisit && req.cookies.get(LOCALE_COOKIE)?.value !== pathLocale) {
    response.cookies.set(LOCALE_COOKIE, pathLocale, { ...attrs, path: "/", maxAge: 60 * 60 * 24 * 365 });
  }

  // 4. Messages follow the site language: a signed-in shopper's language (address, else cookie) is written to the
  //    profile once per change, so Telegram notifications / login codes / reminders arrive in the language they read.
  const accessToken = fresh?.access_token ?? (dropSession ? undefined : req.cookies.get(ACCESS_COOKIE)?.value);
  const siteLocale = pathLocale ?? (/^\/oz(?:\/|$)/.test(req.nextUrl.pathname) ? DEFAULT_LOCALE : req.cookies.get(LOCALE_COOKIE)?.value);
  if (accessToken && siteLocale && SYNC_LOCALES.has(siteLocale) && req.cookies.get(LANG_SYNC_COOKIE)?.value !== siteLocale && !req.headers.has("rsc")) {
    if (await syncLanguage(accessToken, siteLocale, clientIpFrom(req.headers))) {
      response.cookies.set(LANG_SYNC_COOKIE, siteLocale, { httpOnly: true, ...attrs, path: "/", maxAge: 60 * 60 * 24 * 365 });
    }
  }

  if (fresh) {
    response.cookies.set(ACCESS_COOKIE, fresh.access_token, { httpOnly: true, ...attrs, path: "/", maxAge: 60 * 15 });
    response.cookies.set(REFRESH_COOKIE, fresh.refresh_token, { httpOnly: true, ...attrs, path: "/", maxAge: 60 * 60 * 24 * 30 });
  } else if (dropSession) {
    response.cookies.set(REFRESH_COOKIE, "", { httpOnly: true, ...attrs, path: "/", maxAge: 0 });
  }
  return response;
}

export const config = {
  // Every page and Route Handler (so the refresh happens wherever the first request after expiry lands), not static assets.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|woff2?)$).*)"],
};
