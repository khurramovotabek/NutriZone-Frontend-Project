"use client";

import { createContext, useContext } from "react";
import { BadgeCheck, Banknote, MessageCircle, Phone, RefreshCcw } from "lucide-react";
import { useTranslations } from "next-intl";

type Support = { phone: string; telegram: string };
const SupportContext = createContext<Support>({ phone: "", telegram: "" });

/** The shop's help line (Dashboard → Sozlamalar), read once by the checkout layout on the server. */
export function CheckoutSupportProvider({ value, children }: { value: Support; children: React.ReactNode }) {
  return <SupportContext.Provider value={value}>{children}</SupportContext.Provider>;
}

const prettyPhone = (p: string) => p.replace(/^\+?998(\d{2})(\d{3})(\d{2})(\d{2})$/, "+998 $1 $2 $3 $4");

/**
 * The last doubts before "Buyurtma berish": is it original, when do I pay, what if something is wrong -- and a human
 * to ask (a phone call or the shop's Telegram), so a hesitating shopper asks instead of leaving.
 */
export default function CheckoutTrust() {
  const t = useTranslations("checkout.trust");
  const { phone, telegram } = useContext(SupportContext);
  const tg = telegram.replace(/^@/, "").trim();
  const points = [
    { icon: BadgeCheck, title: t("originalTitle"), text: t("originalText") },
    { icon: Banknote, title: t("payTitle"), text: t("payText") },
    { icon: RefreshCcw, title: t("swapTitle"), text: t("swapText") },
  ];
  return (
    <section aria-label={t("label")} className="nz-glass rounded-2xl p-4">
      <ul className="grid gap-3 sm:grid-cols-3">
        {points.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-2.5">
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" strokeWidth={1.9} aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold text-ink">{title}</span>
              <span className="block text-xs leading-snug text-ink-muted">{text}</span>
            </span>
          </li>
        ))}
      </ul>
      {(phone || tg) && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3 text-xs">
          <span className="font-medium text-ink-muted">{t("help")}</span>
          {phone && (
            <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1.5 font-semibold text-primary">
              <Phone className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />{prettyPhone(phone)}
            </a>
          )}
          {tg && (
            <a href={`https://t.me/${tg}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/12 px-3 py-1.5 font-semibold text-sky-600 dark:text-sky-400">
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />{t("telegram")}
            </a>
          )}
        </div>
      )}
    </section>
  );
}
