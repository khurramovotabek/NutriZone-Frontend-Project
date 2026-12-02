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
