import { AdminEntryToast } from "@/components/layout/admin-entry-toast";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getEffectiveStoreConfig } from "@/features/settings/queries";

export default async function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const config = await getEffectiveStoreConfig();

  return (
    <>
      <SiteHeader phone={config.phone} storeName={config.name} />
      <main>{children}</main>
      <SiteFooter config={config} />
      <MobileBottomNav />
      <AdminEntryToast />
    </>
  );
}
