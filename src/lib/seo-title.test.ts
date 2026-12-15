import { describe, expect, it } from "vitest";
import { seoProductName } from "./seo";

const uz = (n: string) => `${n} narxi Toshkentda`;
const fits = (n: string) => uz(n).length <= 65;

describe("seoProductName", () => {
  it("keeps a name that already fits", () => {
    expect(seoProductName("Olimp Labs Erekton® Ultra — 30 kapsula", fits)).toBe("Olimp Labs Erekton® Ultra — 30 kapsula");
  });
  it("drops the serving count, then the flavour, keeping descriptor and size", () => {
    expect(seoProductName("Hi-Tech L-Glutamine — L-glutamin, ta’msiz, 500 g (100 porsiya)", fits)).toBe("Hi-Tech L-Glutamine — L-glutamin, ta’msiz, 500 g");
    expect(seoProductName("BSN N.O.-Xplode pre-workout — uzum ta’mi, 1,11 kg (60 porsiya)", fits)).toBe("BSN N.O.-Xplode pre-workout — 1,11 kg");
  });
  it("falls back to brand + product + size when the descriptor does not fit", () => {
    expect(seoProductName("BioTechUSA 100% Creatine Monohydrate — kreatin monogidrat, ta’msiz, 300 g (60 porsiya)", fits)).toBe(
      "BioTechUSA 100% Creatine Monohydrate — 300 g",
    );
  });
  it("keeps a bracketed local name when the title is only slightly long", () => {
    const loose = (n: string) => uz(n).length <= 77;
    expect(seoProductName("Nutricost Iron Bisglycinate (temir bisglitsinat) 25 mg — 120 kapsula", fits, loose)).toBe(
      "Nutricost Iron Bisglycinate (temir bisglitsinat) 25 mg",
    );
    expect(seoProductName("Nutricost Iron Bisglycinate (temir bisglitsinat) 25 mg — 120 kapsula", fits)).toBe("Nutricost Iron Bisglycinate 25 mg");
  });
  it("keeps a bracketed keyword over the pack count in Russian", () => {
    const ru = (n: string) => `${n} — цена в Ташкенте`.length <= 65;
    expect(seoProductName("Nutricost Astaxanthin (астаксантин) 12 мг — 60 мягких капсул", ru)).toBe("Nutricost Astaxanthin (астаксантин) 12 мг");
  });
});
