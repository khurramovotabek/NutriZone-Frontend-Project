import { describe, expect, it } from "vitest";
import { localizeHref } from "./config";

describe("localizeHref", () => {
  it("prefixes in-site page links on Russian and English pages", () => {
    expect(localizeHref("/categories/sports-nutrition", "ru")).toBe("/ru/categories/sports-nutrition");
    expect(localizeHref("/products?page=2", "en")).toBe("/en/products?page=2");
    expect(localizeHref("/", "ru")).toBe("/ru");
    expect(localizeHref("/?season=winter", "ru")).toBe("/ru?season=winter");
  });
  it("leaves Uzbek, prefixed, external and file links alone", () => {
    expect(localizeHref("/categories/kreatin", "uz")).toBe("/categories/kreatin");
    expect(localizeHref("/ru/blog", "ru")).toBe("/ru/blog");
    expect(localizeHref("/en", "en")).toBe("/en");
    expect(localizeHref("https://t.me/nutrizonepit", "ru")).toBe("https://t.me/nutrizonepit");
    expect(localizeHref("//cdn.example.com/x", "ru")).toBe("//cdn.example.com/x");
    expect(localizeHref("#faq", "ru")).toBe("#faq");
    expect(localizeHref("/llms.txt", "ru")).toBe("/llms.txt");
    expect(localizeHref("/feeds/google.xml", "en")).toBe("/feeds/google.xml");
    expect(localizeHref("/api/auth/logout", "ru")).toBe("/api/auth/logout");
  });
});
