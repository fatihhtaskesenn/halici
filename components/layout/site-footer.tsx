import Link from "next/link";
import { BrandLogo } from "@/components/ui/brand-logo";
import { storeConfig, type StoreConfig } from "@/lib/store-config";

const link = "block text-sm text-fog transition-colors hover:text-white";

export function SiteFooter({ config = storeConfig }: { config?: StoreConfig }) {
  return (
    <footer className="mt-20 border-t border-line bg-ink/80 pb-20 text-chalk backdrop-blur-sm sm:mt-28 md:pb-0">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12 lg:px-8">
        <div>
          <Link
            href="/"
            aria-label={`${config.name} — Ana sayfa`}
            className="inline-block transition-opacity hover:opacity-85"
          >
            <BrandLogo variant="footer" inverted />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-fog">
            {config.tagline}
          </p>
        </div>
        <nav aria-label="Alt menü" className="space-y-3">
          <p className="text-[11px] tracking-[0.22em] text-muted uppercase">
            Keşfet
          </p>
          <Link href="/" className={link}>Ana Sayfa</Link>
          <Link href="/urunler" className={link}>Halı Kataloğu</Link>
          <Link href="/koleksiyonlar" className={link}>Koleksiyonlar</Link>
          <Link href="/cok-satanlar" className={link}>Çok Satanlar</Link>
          <Link href="/magazamiz" className={link}>Mağazamız</Link>
          <Link href="/iletisim" className={link}>İletişim ve Konum</Link>
          <Link href="/gizlilik" className={link}>Gizlilik Bilgilendirmesi</Link>
        </nav>
        <div className="space-y-3 text-sm text-fog">
          <p className="text-[11px] tracking-[0.22em] text-muted uppercase">
            Mağaza
          </p>
          {config.address && <p>{config.address}</p>}
          {config.phone && <p>{config.phone}</p>}
          {config.social.instagram && (
            <a href={config.social.instagram} target="_blank" rel="noopener noreferrer" className={link}>
              Instagram
            </a>
          )}
          {config.social.facebook && (
            <a href={config.social.facebook} target="_blank" rel="noopener noreferrer" className={link}>
              Facebook
            </a>
          )}
          {!config.address && !config.phone && (
            <p className="text-muted">İletişim bilgileri yakında eklenecek.</p>
          )}
        </div>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-sm leading-7 text-fog">
            <span>Bu sistem</span>
            <a
              href="https://stonecouper.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="StoneCouper — stonecouper.com"
              className="inline-flex shrink-0 items-center transition-opacity hover:opacity-85"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/stonecouper-logo.png"
                alt="StoneCouper"
                className="h-16 w-auto object-contain opacity-95 sm:h-20"
              />
            </a>
            <span>tarafından geliştirilmiştir.</span>
          </div>
          <a
            href="https://stonecouper.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-sm font-semibold text-chalk underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-brand-500"
          >
            stonecouper.com
          </a>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-5 text-xs text-muted sm:flex-row lg:px-8">
          <p>© {new Date().getFullYear()} {config.name}. Tüm hakları saklıdır.</p>
          <div className="flex items-center gap-5">
            <p className="tracking-[0.16em] uppercase">Evlerinize Renk Katan Halılar</p>
            <Link
              href="/admin"
              rel="nofollow"
              className="text-[11px] text-muted/70 transition-colors hover:text-chalk"
            >
              Yönetim
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
