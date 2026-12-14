import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";

const run = (path: string, cookie?: string) =>
  proxy(new NextRequest(`https://nutrizone.uz${path}`, { headers: cookie ? { cookie } : {} }));

describe("/uz addresses", () => {
  it.each([
    ["/uz", "https://nutrizone.uz/"],
    ["/uz/", "https://nutrizone.uz/"],
    ["/uz/products/whey?flavour=choc", "https://nutrizone.uz/products/whey?flavour=choc"],
  ])("%s redirects permanently to the plain path", async (path, target) => {
    const res = await run(path, "nz_locale=ru");
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe(target);
    expect(res.cookies.get("nz_locale")?.value).toBe("uz");
  });

  it.each(["/uzbek-protein", "/products/uz", "/ru/uz"])("%s is not touched", async (path) => {
    const res = await run(path);
    expect(res.status).not.toBe(308);
  });
});

describe("language cookie on /ru and /en addresses", () => {
  it.each(["/ru", "/ru/products/whey", "/en/categories/proteins"])(
    "%s: a first-time anonymous visitor gets no Set-Cookie (the nginx page cache can store it)",
    async (path) => {
      const res = await run(path);
      expect(res.headers.get("set-cookie")).toBeNull();
    },
  );

  it("a visitor whose cookie names another language is switched by the server", async () => {
    const res = await run("/ru/products", "nz_locale=uz");
    expect(res.cookies.get("nz_locale")?.value).toBe("ru");
  });

  it("a visitor with a cart (never page-cached) still gets the cookie from the server", async () => {
    const res = await run("/en/products", "nz_cart_code=abc");
    expect(res.cookies.get("nz_locale")?.value).toBe("en");
  });

  it("the same language needs no cookie", async () => {
    const res = await run("/ru/products", "nz_locale=ru");
    expect(res.headers.get("set-cookie")).toBeNull();
  });
});

describe("messages follow the site language", () => {
  const withFetch = async (fn: (calls: { url: string; body: string; headers: Record<string, string> }[]) => Promise<void>, ok = true) => {
    const calls: { url: string; body: string; headers: Record<string, string> }[] = [];
    const real = globalThis.fetch;
    globalThis.fetch = (async (url: string, init: RequestInit) => {
      calls.push({ url: String(url), body: String(init?.body ?? ""), headers: (init?.headers ?? {}) as Record<string, string> });
      return new Response("{}", { status: ok ? 200 : 500 });
    }) as typeof fetch;
    try {
      await fn(calls);
    } finally {
      globalThis.fetch = real;
    }
  };

  it("a signed-in shopper on /ru gets the profile language set once", async () => {
    await withFetch(async (calls) => {
      const res = await run("/ru/products", "nz_access_token=t; nz_locale=ru");
      expect(calls).toHaveLength(1);
      expect(calls[0].url).toContain("/identity/users/me");
      expect(JSON.parse(calls[0].body)).toEqual({ language: "ru" });
      expect(res.cookies.get("nz_lang_sync")?.value).toBe("ru");
    });
  });

  it("an already-synced language makes no call", async () => {
    await withFetch(async (calls) => {
      await run("/ru/products", "nz_access_token=t; nz_locale=ru; nz_lang_sync=ru");
      expect(calls).toHaveLength(0);
    });
  });

  it("anonymous visitors make no call", async () => {
    await withFetch(async (calls) => {
      await run("/en/products", "nz_locale=en");
      expect(calls).toHaveLength(0);
    });
  });

  it("a failed call sets no marker (tried again on the next page)", async () => {
    await withFetch(async () => {
      const res = await run("/products", "nz_access_token=t; nz_locale=en");
      expect(res.cookies.get("nz_lang_sync")).toBeUndefined();
    }, false);
  });
});
