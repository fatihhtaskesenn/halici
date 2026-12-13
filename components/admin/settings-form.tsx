"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import {
  updateStoreSettingsAction,
  type ActionResult,
} from "@/features/settings/actions";
import type { DynamicStoreSettings } from "@/types/admin";

const initialState: ActionResult = { ok: false, message: "" };

const inputCls =
  "w-full border border-white/20 bg-[#14181f] px-3 py-2 text-base text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:text-xs";
const labelCls =
  "mb-1 block text-[11px] font-medium tracking-wider text-fog uppercase";

export function AdminSettingsForm({
  settings,
}: {
  settings: DynamicStoreSettings;
}) {
  const [state, formAction, isPending] = useActionState(
    updateStoreSettingsAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-6">
      {state.message && (
        <div
          role="status"
          className={`border p-3.5 text-xs ${
            state.ok
              ? "border-emerald-400/40 bg-emerald-950/40 text-emerald-200"
              : "border-red-400/40 bg-red-950/40 text-red-200"
          }`}
        >
          {state.message}
        </div>
      )}

      <section className="space-y-4 border border-white/10 bg-[#1b2028] p-5">
        <h2 className="border-b border-white/10 pb-2.5 font-serif text-lg text-white">
          Mağaza Kimliği ve İletişim Kanalları
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="storeName" className={labelCls}>
              Mağaza / Marka Adı *
            </label>
            <input
              id="storeName"
              name="storeName"
              required
              defaultValue={settings.storeName}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="tagline" className={labelCls}>
              Kısa Mağaza Tanıtım Cümlesi *
            </label>
            <input
              id="tagline"
              name="tagline"
              required
              defaultValue={settings.tagline}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="phone" className={labelCls}>
              Mağaza Telefon Numarası
            </label>
            <input
              id="phone"
              name="phone"
              defaultValue={settings.phone}
              placeholder="Ör: +90 (342) 220 10 20"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="whatsappNumber" className={labelCls}>
              WhatsApp Sipariş & Bilgi Hattı Numarası
            </label>
            <input
              id="whatsappNumber"
              name="whatsappNumber"
              defaultValue={settings.whatsappNumber}
              placeholder="Ör: +90 532 123 45 67"
              className={inputCls}
            />
            <p className="mt-1 text-[11px] text-muted">
              Geçerli bir cep numarası girdiğinizde tüm ürün sayfalarındaki
              &quot;WhatsApp ile fiyat / bilgi sor&quot; butonu otomatik aktif
              olur.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4 border border-white/10 bg-[#1b2028] p-5">
        <h2 className="border-b border-white/10 pb-2.5 font-serif text-lg text-white">
          Fiziksel Konum, Harita ve Çalışma Saatleri
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="address" className={labelCls}>
              Mağaza Açık Adresi
            </label>
            <input
              id="address"
              name="address"
              defaultValue={settings.address}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="mapUrl" className={labelCls}>
              Google Haritalar Dış Bağlantısı
            </label>
            <input
              id="mapUrl"
              name="mapUrl"
              defaultValue={settings.mapUrl}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="mapEmbedUrl" className={labelCls}>
              Harita Gömme (Embed) Adresi
            </label>
            <input
              id="mapEmbedUrl"
              name="mapEmbedUrl"
              defaultValue={settings.mapEmbedUrl}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="instagramUrl" className={labelCls}>
              Instagram Sayfa Adresi
            </label>
            <input
              id="instagramUrl"
              name="instagramUrl"
              defaultValue={settings.instagramUrl}
              placeholder="https://instagram.com/..."
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="facebookUrl" className={labelCls}>
              Facebook Sayfa Adresi
            </label>
            <input
              id="facebookUrl"
              name="facebookUrl"
              defaultValue={settings.facebookUrl}
              placeholder="https://facebook.com/..."
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="workingHoursText" className={labelCls}>
              Çalışma Saatleri (Her satıra Gün: Saat biçiminde yazın)
            </label>
            <textarea
              id="workingHoursText"
              name="workingHoursText"
              rows={3}
              defaultValue={settings.workingHoursText}
              className={inputCls}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4 border border-white/10 bg-[#1b2028] p-5">
        <h2 className="border-b border-white/10 pb-2.5 font-serif text-lg text-white">
          E-Ticaret Vitrin Gösterim Davranışı
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="stockDisplayMode" className={labelCls}>
              Müşteri Vitrininde Stok Gösterim Kuralı
            </label>
            <select
              id="stockDisplayMode"
              name="stockDisplayMode"
              defaultValue={settings.stockDisplayMode}
              className={inputCls}
            >
              <option value="status_only" className="bg-[#14181f]">
                Stokta / Tükendi etiketi göster (gerçek adet gizli kalır)
              </option>
              <option value="ask_when_low" className="bg-[#14181f]">
                Kritik az stoktaki halılarda &quot;Mağazaya Sorun&quot; göster
              </option>
            </select>
          </div>

          <div className="flex items-center pt-5 text-xs">
            <label className="inline-flex cursor-pointer items-center gap-2 text-white">
              <input
                type="checkbox"
                name="isDemo"
                defaultChecked={settings.isDemo}
                className="size-4 accent-brand-600"
              />
              <span>
                Vitrin üstünde &quot;Demo örnek veri&quot; bilgilendirme bandını
                göster
              </span>
            </label>
          </div>
        </div>
      </section>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center gap-2 bg-brand-600 px-6 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase hover:bg-brand-700 disabled:opacity-50"
      >
        <Save aria-hidden className="size-4" />
        {isPending ? "Kaydediliyor..." : "Ayarları Kaydet ve Vitrine Yansıt"}
      </button>
    </form>
  );
}
