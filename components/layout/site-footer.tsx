import Link from "next/link";
import { BrandLogo } from "@/components/ui/brand-logo";
import { storeConfig } from "@/lib/store-config";

const link = "block text-sm text-fog transition-colors hover:text-white";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-ink/80 pb-20 text-chalk backdrop-blur-sm sm:mt-28 md:pb-0">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:grid-cols-3 lg:px-8">
        <div>
          <Link
            href="/"
            aria-label={`${storeConfig.name} — Ana sayfa`}
            className="inline-block transition-opacity hover:opacity-85"
          >
            <BrandLogo variant="footer" inverted />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-fog">
            {storeConfig.tagline}
          </p>
        </div>
        <nav aria-label="Alt menü" className="space-y-3">
          <p className="text-[11px] tracking-[0.22em] text-muted uppercase">
            Keşfet
          </p>
          <Link href="/" className={link}>Ana Sayfa</Link>
          <Link href="/urunler" className={link}>Halı Kataloğu</Link>
          <Link href="/magazamiz" className={link}>Mağazamız</Link>
          <Link href="/iletisim" className={link}>İletişim ve Konum</Link>
          <Link href="/gizlilik" className={link}>Gizlilik Bilgilendirmesi</Link>
        </nav>
        <div className="space-y-3 text-sm text-fog">
          <p className="text-[11px] tracking-[0.22em] text-muted uppercase">
            Mağaza
          </p>
          {storeConfig.address && <p>{storeConfig.address}</p>}
          {storeConfig.phone && <p>{storeConfig.phone}</p>}
          {storeConfig.social.instagram && (
            <a href={storeConfig.social.instagram} target="_blank" rel="noopener noreferrer" className={link}>
              Instagram
            </a>
          )}
          {storeConfig.social.facebook && (
            <a href={storeConfig.social.facebook} target="_blank" rel="noopener noreferrer" className={link}>
              Facebook
            </a>
          )}
          {!storeConfig.address && !storeConfig.phone && (
            <p className="text-muted">İletişim bilgileri yakında eklenecek.</p>
          )}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-5 text-xs text-muted sm:flex-row lg:px-8">
          <p>© {new Date().getFullYear()} {storeConfig.name}. Tüm hakları saklıdır.</p>
          <p className="tracking-[0.16em] uppercase">Evlerinize Renk Katan Halılar</p>
        </div>
      </div>
    </footer>
  );
}
