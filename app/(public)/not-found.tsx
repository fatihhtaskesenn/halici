import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";

export default function PublicNotFound() {
  return (
    <>
      <PageHero
        eyebrow="404"
        title="Aradığınız sayfa bulunamadı"
        description="Bağlantı değişmiş veya kaldırılmış olabilir. Koleksiyonumuza dönerek tüm halıları inceleyebilirsiniz."
      >
        <div className="flex flex-wrap gap-3">
          <Link
            href="/urunler"
            className="inline-flex items-center justify-center border border-white bg-white px-7 py-3.5 text-xs font-medium tracking-[0.2em] text-ink uppercase transition-colors hover:bg-transparent hover:text-white"
          >
            Halıları incele
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center border border-white/50 px-7 py-3.5 text-xs font-medium tracking-[0.2em] text-white uppercase transition-colors hover:border-white hover:bg-white/15"
          >
            Ana sayfaya dön
          </Link>
        </div>
      </PageHero>
    </>
  );
}
