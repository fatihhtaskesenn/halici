import Link from "next/link";
import { storeConfig } from "@/lib/store-config";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-stone-200 bg-stone-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="font-serif text-lg text-stone-900">{storeConfig.name}</p>
          <p className="mt-2 text-sm text-stone-600">{storeConfig.tagline}</p>
        </div>
        <nav aria-label="Alt menü" className="space-y-2 text-sm">
          <Link href="/urunler" className="block text-stone-700 hover:text-brand-700">
            Halılar
          </Link>
          <Link href="/magazamiz" className="block text-stone-700 hover:text-brand-700">
            Mağazamız
          </Link>
          <Link href="/iletisim" className="block text-stone-700 hover:text-brand-700">
            İletişim
          </Link>
          <Link href="/gizlilik" className="block text-stone-700 hover:text-brand-700">
            Gizlilik ve iletişim bilgilendirmesi
          </Link>
        </nav>
        <div className="space-y-1 text-sm text-stone-700">
          {storeConfig.address && <p>{storeConfig.address}</p>}
          {storeConfig.phone && <p>{storeConfig.phone}</p>}
          {storeConfig.social.instagram && (
            <a
              href={storeConfig.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="block hover:text-brand-700"
            >
              Instagram
            </a>
          )}
          {storeConfig.social.facebook && (
            <a
              href={storeConfig.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="block hover:text-brand-700"
            >
              Facebook
            </a>
          )}
          {!storeConfig.address && !storeConfig.phone && (
            <p className="text-stone-500">İletişim bilgileri yakında eklenecek.</p>
          )}
        </div>
      </div>
    </footer>
  );
}
