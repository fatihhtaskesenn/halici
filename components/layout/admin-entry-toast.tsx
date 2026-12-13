"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, X } from "lucide-react";

const AUTO_DISMISS_MS = 12_000;

export function AdminEntryToast() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const showTimer = window.setTimeout(() => {
      setVisible(true);
    }, 550);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, 550 + AUTO_DISMISS_MS);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <aside
      aria-live="polite"
      aria-label="Yönetici paneli hızlı erişim"
      className="fixed right-3 bottom-[74px] z-50 w-[min(320px,calc(100vw-24px))] border border-brand-500/40 bg-[#171c23]/95 shadow-2xl backdrop-blur-md transition-all duration-300 sm:right-6 sm:bottom-6"
    >
      <div className="flex items-start gap-3 p-3.5">
        <span className="flex size-9 shrink-0 items-center justify-center border border-brand-500/35 bg-brand-700/20 text-brand-500">
          <ShieldCheck aria-hidden className="size-4" />
        </span>

        <Link
          href="/admin/giris"
          prefetch
          onClick={() => setVisible(false)}
          className="group min-w-0 flex-1"
        >
          <p className="text-[10px] font-semibold tracking-[0.18em] text-brand-500 uppercase">
            İşletme Yönetimi
          </p>
          <p className="mt-0.5 text-xs font-medium leading-snug text-white group-hover:text-brand-100">
            Yönetici paneline gitmek için tıklayın
          </p>
          <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-fog transition-colors group-hover:text-white">
            Giriş ekranına geç
            <ArrowRight
              aria-hidden
              className="size-3 transition-transform group-hover:translate-x-0.5"
            />
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Bildirimi kapat"
          className="shrink-0 p-1 text-muted transition-colors hover:text-white"
        >
          <X aria-hidden className="size-3.5" />
        </button>
      </div>
    </aside>
  );
}
