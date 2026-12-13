"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    const msg = `${error.name} ${error.message}`.toLowerCase();
    if (
      msg.includes("chunkloaderror") ||
      msg.includes("loading chunk") ||
      msg.includes("failed to fetch dynamically imported module")
    ) {
      try {
        const key = "halici_global_reloaded";
        if (!sessionStorage.getItem(key)) {
          sessionStorage.setItem(key, "1");
          window.location.reload();
        }
      } catch {
        // yoksay
      }
    }
  }, [error]);

  return (
    <html lang="tr">
      <body className="flex min-h-screen items-center justify-center bg-[#1c2127] px-5 text-center text-[#eceae4] antialiased">
        <div className="w-full max-w-md border border-white/15 bg-[#1b2028] p-6 shadow-2xl">
          <p className="text-[11px] tracking-[0.2em] text-[#d98a70] uppercase">
            Halıcı
          </p>
          <h2 className="mt-2 font-serif text-2xl text-white">
            Sayfa Yenilenmesi Gerekiyor
          </h2>
          <p className="mt-2 text-xs leading-5 text-[#c7c5be]">
            Güncel sürümü yüklemek için lütfen sayfayı yenileyin.
          </p>
          {error.message && (
            <p className="mt-3 border border-white/10 bg-[#12161d] px-3 py-2 font-mono text-[11px] text-[#9b9a94] break-words">
              {error.message}
            </p>
          )}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 bg-[#c96f53] px-6 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#b55c42]"
          >
            Sayfayı Yenile
          </button>
        </div>
      </body>
    </html>
  );
}
