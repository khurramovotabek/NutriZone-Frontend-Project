/**
 * The storefront's season by the Tashkent calendar: snow in winter (Dec–Feb), blossom petals in spring (Mar–May),
 * green leaves in summer (Jun–Aug), yellow leaves in autumn (Sep–Nov); the Santa hat on the logo in December,
 * until the New Year.
 */
export type Season = "winter" | "spring" | "summer" | "autumn";

export const SEASONS: readonly Season[] = ["winter", "spring", "summer", "autumn"];

/** Month (1–12) and day in Asia/Tashkent -- the shop's clock, not the visitor's device zone. */
export function tashkentDate(now: Date = new Date()): { month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", month: "numeric", day: "numeric" }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? "0");
  return { month: get("month"), day: get("day") };
}

export function seasonOf(month: number): Season {
  if (month === 12 || month <= 2) return "winter";
  if (month <= 5) return "spring";
  if (month <= 8) return "summer";
  return "autumn";
}

/** December, up to New Year's Eve: the logo wears a Santa hat. */
export function isNewYearEve(month: number): boolean {
  return month === 12;
}
