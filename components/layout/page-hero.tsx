import Link from "next/link";
import { DemoBanner } from "@/components/layout/demo-banner";
import { storeConfig } from "@/lib/store-config";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  /** Ürün detay gibi görsel odaklı sayfalarda daha kompakt üst bant kullanır. */
  compact?: boolean;
  /** Arka planda ana sayfa videosunu düşük opaklıkta atmosfer olarak oynatır. */
  ambientVideo?: boolean;
  children?: React.ReactNode;
}

/**
 * İç sayfalara ana sayfadaki esintili kıyı atmosferini taşır ve gövdeye yumuşak geçiş yapar.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  compact = false,
  ambientVideo = true,
  children,
}: PageHeroProps) {
  return (
    <>
      <section
        className={cn(
          "relative w-full overflow-hidden bg-paper text-chalk",
          compact ? "pt-24 pb-8 sm:pt-36 sm:pb-12" : "pt-28 pb-12 sm:pt-44 sm:pb-20"
        )}
      >
        {ambientVideo && (
          <video
            src={storeConfig.homeVideoUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover object-[68%_center] opacity-35 lg:object-center"
          />
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-paper via-paper/70 to-ink/60"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/75 via-paper/35 to-transparent"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-5 lg:px-8">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav
              aria-label="Konum"
              className="rise mb-4 flex flex-wrap items-center gap-2 text-[11px] tracking-[0.2em] text-fog uppercase"
              style={{ "--d": 60 } as React.CSSProperties}
            >
              {breadcrumbs.map((item, idx) => (
                <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden className="text-white/30">/</span>}
                  {item.href ? (
                    <Link href={item.href} className="transition-colors hover:text-white">
                      {item.label}
                    </Link>
                  ) : (
                    <span className="text-chalk">{item.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}

          {eyebrow && (
            <p
              className="eyebrow rise"
              style={{ "--d": 100 } as React.CSSProperties}
            >
              {eyebrow}
            </p>
          )}

          <h1
            className={cn(
              "rise font-serif tracking-tight text-chalk",
              eyebrow ? "mt-4" : "mt-1",
              compact
                ? "text-2xl leading-tight sm:text-4xl"
                : "max-w-3xl text-3xl leading-[1.08] sm:text-6xl"
            )}
            style={{ "--d": 200 } as React.CSSProperties}
          >
            {title}
          </h1>

          {description && (
            <p
              className="rise mt-5 max-w-xl text-base leading-7 text-fog sm:text-lg"
              style={{ "--d": 320 } as React.CSSProperties}
            >
              {description}
            </p>
          )}

          {children && (
            <div
              className="rise mt-8"
              style={{ "--d": 420 } as React.CSSProperties}
            >
              {children}
            </div>
          )}
        </div>
      </section>
      <DemoBanner />
    </>
  );
}
