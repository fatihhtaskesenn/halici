"use client";

import { Printer } from "lucide-react";

export function PrintReceiptButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 bg-brand-600 px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase hover:bg-brand-700 print:hidden"
    >
      <Printer aria-hidden className="size-4" />
      Fişi Yazdır
    </button>
  );
}
