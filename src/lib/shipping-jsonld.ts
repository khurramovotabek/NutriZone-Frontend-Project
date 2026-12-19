import { API_BASE_URL } from "@/lib/api";
import { internalTokenHeader } from "@/lib/internal-token";

/**
 * schema.org OfferShippingDetails from the live delivery tariffs (Dashboard → Yetkazib berish narxlari, the numbers
 * checkout charges): Tashkent city by courier, every other region by BTS. Google shows "Delivery ... · 1–2 days"
 * under the product in search; null (nothing claimed) when the API can't be read.
 */
interface Zone { fee: string; min_fee?: string }
interface Options { currency: string; zones: { tashkent: Zone; regions: Zone }; free_from?: string | null }

const days = (min: number, max: number) => ({ "@type": "QuantitativeValue", minValue: min, maxValue: max, unitCode: "DAY" });

function details(rate: string, currency: string, region: string | null, transit: [number, number]) {
  return {
    "@type": "OfferShippingDetails",
    shippingRate: { "@type": "MonetaryAmount", value: Math.round(Number(rate)), currency },
    shippingDestination: { "@type": "DefinedRegion", addressCountry: "UZ", ...(region ? { addressRegion: region } : {}) },
    deliveryTime: { "@type": "ShippingDeliveryTime", handlingTime: days(0, 1), transitTime: days(transit[0], transit[1]) },
  };
}

export type ShippingDetails = Record<string, unknown>[];

export async function loadShippingDetails(): Promise<ShippingDetails | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/orders/delivery-options?lang=en`, { headers: internalTokenHeader(), next: { revalidate: 3600 } });
    const body = await res.json();
    if (!res.ok || !body?.success) return null;
    const o = body.data as Options;
    if (!Number.isFinite(Number(o.zones.tashkent.fee)) || !Number.isFinite(Number(o.zones.regions.fee))) return null;
    // ISO 3166-2:UZ "TK" = Tashkent city; the country-wide entry covers every region (Tashkent region included)
    return [details(o.zones.tashkent.fee, o.currency, "TK", [0, 1]), details(o.zones.regions.fee, o.currency, null, [1, 2])];
  } catch {
    return null;
  }
}
