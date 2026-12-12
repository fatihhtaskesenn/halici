"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { StoreGalleryItem } from "@/lib/store-config";
import { cn } from "@/lib/utils";

interface StoreGallerySliderProps {
  items: StoreGalleryItem[];
  intervalMs?: number;
}

export function StoreGallerySlider({
  items,
  intervalMs = 4500,
}: StoreGallerySliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = items.length;

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (paused || count <= 1) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const timer = setInterval(goNext, intervalMs);
    return () => clearInterval(timer);
  }, [paused, count, intervalMs, goNext]);

  if (count === 0) return null;

  const current = items[activeIndex] ?? items[0];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Mağaza görselleri"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") goPrev();
        if (e.key === "ArrowRight") goNext();
      }}
      className="space-y-4"
    >
      {/* Ana slayt sahnesi */}
      <div className="group relative aspect-[16/10] w-full overflow-hidden border border-line bg-ink shadow-2xl sm:aspect-video">
        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={item.src}
              aria-hidden={!isActive}
              className={cn(
                "absolute inset-0 transition-opacity duration-1000 ease-out",
                isActive ? "z-10 opacity-100" : "z-0 pointer-events-none opacity-0"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt}
                loading={idx === 0 ? "eager" : "lazy"}
                className={cn(
                  "h-full w-full object-cover transition-transform duration-[5000ms] ease-out",
                  isActive ? "scale-[1.04]" : "scale-100"
                )}
              />
            </div>
          );
        })}

        {/* Alt karartma ve başlık */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-36 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
        />

        <div className="absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-3 p-3.5 sm:gap-4 sm:p-8">
          <div>
            <p className="text-[10px] font-medium tracking-[0.2em] text-brand-500 uppercase sm:text-[11px]">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(count).padStart(2, "0")}
            </p>
            {current && (
              <p
                aria-live="polite"
                className="mt-0.5 font-serif text-base text-white sm:mt-1 sm:text-2xl"
              >
                {current.caption}
              </p>
            )}
          </div>

          {count > 1 && (
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Önceki mağaza görseli"
                className="inline-flex size-9 items-center justify-center border border-white/30 bg-black/45 text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-white hover:text-ink sm:size-10"
              >
                <ChevronLeft aria-hidden className="size-4 sm:size-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Sonraki mağaza görseli"
                className="inline-flex size-9 items-center justify-center border border-white/30 bg-black/45 text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-white hover:text-ink sm:size-10"
              >
                <ChevronRight aria-hidden className="size-4 sm:size-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Küçük önizleme şeridi */}
      {count > 1 && (
        <div
          role="tablist"
          aria-label="Mağaza fotoğrafları seçimi"
          className="grid grid-cols-5 gap-1.5 sm:gap-4"
        >
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.src}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${idx + 1}. görsel: ${item.caption}`}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "group relative aspect-video overflow-hidden border transition-all duration-300",
                  isActive
                    ? "border-brand-500 opacity-100 ring-1 ring-brand-500/60"
                    : "border-line opacity-55 hover:border-white/40 hover:opacity-90"
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
