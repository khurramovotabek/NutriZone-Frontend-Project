import { segmentMetadata } from "@/lib/page-meta";
import { AppMessages } from "@/i18n/ClientMessages";
import { getPublicSiteSettings } from "@/lib/settings-api";
import { CheckoutSupportProvider } from "@/components/checkout/CheckoutTrust";

export const generateMetadata = segmentMetadata("checkout");

export default async function CheckoutLayout({ children }: { children: React.ReactNode }) {
  const site = await getPublicSiteSettings().then((r) => r.data).catch(() => null);
  return (
    <AppMessages>
      <CheckoutSupportProvider value={{ phone: site?.support_phone?.trim() ?? "", telegram: site?.telegram_username?.trim() ?? "" }}>{children}</CheckoutSupportProvider>
    </AppMessages>
  );
}
