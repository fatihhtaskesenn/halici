"use client";

import { useEffect } from "react";
import Link from "next/link";

function isChunkLoadError(error: Error): boolean {
  const msg = `${error.name} ${error.message}`.toLowerCase();
  return (
    msg.includes("chunkloaderror") ||
    msg.includes("loading chunk") ||
    msg.includes("failed to fetch dynamically imported module")
  );
}

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (isChunkLoadError(error)) {
      try {
        const key = "halici_chunk_reloaded";
        if (!sessionStorage.getItem(key)) {
          sessionStorage.setItem(key, "1");
          window.location.reload();
        }
      } catch {
        // sessionStorage erişimi yoksa sessizce devam et
      }
    }
  }, [error]);

  return (
    <div className="flex min-h-[70svh] flex-col items-center justify-center px-5 py-16 text-center">
      <div className="w-full max-w-md border border-white/15 bg-[#1b2028] p-6 shadow-2xl">
        <p className="text-[11px] font-medium tracking-[0.2em] text-brand-500 uppercase">
          Sayfa Güncellemesi
        </p>
        <h2 className="mt-2 font-serif text-2xl text-white">
          Bir bağlantı veya sürüm yenilemesi gerekiyor
        </h2>
        <p className="mt-2 text-xs leading-5 text-fog">
          Site kısa süre önce güncellendiyse tarayıcı önbelleğini yenilemek
          sorunu çözecektir.
        </p>
        {error.message && (
          <p className="mt-3 border border-white/10 bg-[#12161d] px-3 py-2 font-mono text-[11px] text-muted break-words">
            {error.message}
          </p>
        )}
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="bg-brand-600 px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-brand-700"
          >
            Sayfayı Yenile
          </button>
          <button
            type="button"
            onClick={() => reset()}
            className="border border-white/20 px-4 py-2.5 text-xs text-fog hover:text-white"
          >
            Tekrar Dene
          </button>
          <Link
            href="/"
            className="border border-white/20 px-4 py-2.5 text-xs text-fog hover:text-white"
          >
            Ana Sayfa
          </Link>
        </div>
      </div>
    </div>
  );
}
