"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Save } from "lucide-react";
import {
  saveProductAction,
  type ProductActionResult,
} from "@/features/products/admin-actions";
import type { AdminProduct } from "@/types/admin";
import type { Category } from "@/types/product";

interface ProductFormProps {
  product?: AdminProduct;
  categories: Category[];
  supplierNames?: string[];
  isOwner: boolean;
}

const initialResult: ProductActionResult = { ok: false, message: "" };

const inputCls =
  "w-full border border-white/20 bg-[#14181f] px-3 py-2 text-base text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:text-xs";
const labelCls =
  "mb-1 block text-[11px] font-medium tracking-wider text-fog uppercase";

export function AdminProductForm({
  product,
  categories,
  supplierNames = [],
  isOwner,
}: ProductFormProps) {
  const [widthCm, setWidthCm] = useState(product?.widthCm ?? 160);
  const [lengthCm, setLengthCm] = useState(product?.lengthCm ?? 230);
  const [costTl, setCostTl] = useState(
    product ? (product.costKurus / 100).toFixed(2) : "4500"
  );
  const [priceTl, setPriceTl] = useState(
    product ? (product.priceKurus / 100).toFixed(2) : "7800"
  );
  const [salePriceTl, setSalePriceTl] = useState(
    product?.salePriceKurus !== undefined
      ? (product.salePriceKurus / 100).toFixed(2)
      : ""
  );

  const [state, formAction, isPending] = useActionState(
    saveProductAction,
    initialResult
  );

  const areaM2 =
    widthCm > 0 && lengthCm > 0
      ? ((widthCm * lengthCm) / 10_000).toFixed(2)
      : "0.00";

  const activeSalePrice =
    salePriceTl.trim() !== "" ? Number(salePriceTl) : Number(priceTl);
  const numericCost = Number(costTl);
  const estimatedUnitMargin =
    isOwner && Number.isFinite(activeSalePrice) && activeSalePrice > 0
      ? Math.round(((activeSalePrice - numericCost) / activeSalePrice) * 100)
      : null;

  return (
    <form action={formAction} className="space-y-6">
      {product && <input type="hidden" name="id" value={product.id} />}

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

      {/* 1. Temel Kimlik */}
      <section className="space-y-4 border border-white/10 bg-[#1b2028] p-5">
        <h2 className="border-b border-white/10 pb-2.5 font-serif text-lg text-white">
          1. Halı Kimlik ve Kod Bilgileri
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label htmlFor="name" className={labelCls}>
              Halı Adı *
            </label>
            <input
              id="name"
              name="name"
              required
              defaultValue={product?.name ?? ""}
              placeholder="Ör: Klasik Bordo Madalyon Salon Halısı"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="sku" className={labelCls}>
              Ürün / SKU Kodu *
            </label>
            <input
              id="sku"
              name="sku"
              required
              defaultValue={product?.sku ?? ""}
              placeholder="Ör: HLC-045"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="barcode" className={labelCls}>
              Barkod
            </label>
            <input
              id="barcode"
              name="barcode"
              defaultValue={product?.barcode ?? ""}
              placeholder="Ör: 8690004400045"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="categorySlug" className={labelCls}>
              Kategori *
            </label>
            <select
              id="categorySlug"
              name="categorySlug"
              defaultValue={product?.categorySlug ?? categories[0]?.slug ?? ""}
              className={inputCls}
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug} className="bg-[#14181f]">
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="brand" className={labelCls}>
              Marka / Koleksiyon
            </label>
            <input
              id="brand"
              name="brand"
              defaultValue={product?.brand ?? "Halıcı Seçki"}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="supplierName" className={labelCls}>
              Tedarikçi / Atölye
            </label>
            <input
              id="supplierName"
              name="supplierName"
              list="registered-suppliers-list"
              defaultValue={product?.supplierName ?? ""}
              placeholder="Ör: Gaziantep Dokuma A.Ş."
              className={inputCls}
            />
            {supplierNames.length > 0 && (
              <datalist id="registered-suppliers-list">
                {supplierNames.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            )}
          </div>

          <div>
            <label htmlFor="rackLocation" className={labelCls}>
              Dükkandaki Konum / Askı No
            </label>
            <input
              id="rackLocation"
              name="rackLocation"
              defaultValue={product?.rackLocation ?? ""}
              placeholder="Ör: Askı Ünitesi A-04"
              className={inputCls}
            />
          </div>
        </div>
      </section>

      {/* 2. Halı Teknik Özellikleri */}
      <section className="space-y-4 border border-white/10 bg-[#1b2028] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
          <h2 className="font-serif text-lg text-white">
            2. Ölçü, Dokuma ve Teknik Detaylar
          </h2>
          <span className="border border-brand-500/35 bg-brand-700/20 px-2.5 py-0.5 text-xs text-brand-100 tabular-nums">
            Tek Halı Alanı: <strong>{areaM2} m²</strong>
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label htmlFor="widthCm" className={labelCls}>
              En (cm) *
            </label>
            <input
              id="widthCm"
              name="widthCm"
              type="number"
              min={20}
              max={1500}
              required
              value={widthCm}
              onChange={(e) => setWidthCm(Number(e.target.value))}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="lengthCm" className={labelCls}>
              Boy (cm) *
            </label>
            <input
              id="lengthCm"
              name="lengthCm"
              type="number"
              min={20}
              max={3000}
              required
              value={lengthCm}
              onChange={(e) => setLengthCm(Number(e.target.value))}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="pileHeightMm" className={labelCls}>
              Hav Yüksekliği (mm)
            </label>
            <input
              id="pileHeightMm"
              name="pileHeightMm"
              type="number"
              step="0.5"
              min={0}
              max={80}
              defaultValue={product?.pileHeightMm ?? 10}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="material" className={labelCls}>
              İplik / Materyal *
            </label>
            <input
              id="material"
              name="material"
              required
              defaultValue={product?.material ?? "Akrilik"}
              placeholder="Ör: Yün, Akrilik, Bambu"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="color" className={labelCls}>
              Ana Renk *
            </label>
            <input
              id="color"
              name="color"
              required
              defaultValue={product?.color ?? ""}
              placeholder="Ör: Bordo, Krem, Gri"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="pattern" className={labelCls}>
              Desen Türü
            </label>
            <input
              id="pattern"
              name="pattern"
              defaultValue={product?.pattern ?? ""}
              placeholder="Ör: Klasik Madalyon"
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label htmlFor="description" className={labelCls}>
            Müşteri Vitrin Açıklaması
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            defaultValue={product?.description ?? ""}
            placeholder="Halının dokusu, kullanım alanı ve bakım önerileri..."
            className={inputCls}
          />
        </div>
      </section>

      {/* 3. Fiyat, Maliyet ve Dükkan Stoku */}
      <section className="space-y-4 border border-white/10 bg-[#1b2028] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
          <h2 className="font-serif text-lg text-white">
            3. Fiyatlandırma ve Dükkan Stok Miktarı
          </h2>
          {isOwner && estimatedUnitMargin !== null && (
            <span className="text-xs text-emerald-300 tabular-nums">
              Kayıtlı maliyete göre tahmini brüt marj:{" "}
              <strong>%{estimatedUnitMargin}</strong>
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {isOwner ? (
            <div>
              <label htmlFor="costTl" className={labelCls}>
                Alış Maliyeti (₺ — Gizli)
              </label>
              <input
                id="costTl"
                name="costTl"
                type="number"
                step="0.01"
                min={0}
                value={costTl}
                onChange={(e) => setCostTl(e.target.value)}
                className={inputCls}
              />
            </div>
          ) : (
            <input type="hidden" name="costTl" value="0" />
          )}

          <div>
            <label htmlFor="priceTl" className={labelCls}>
              Satış Fiyatı (₺) *
            </label>
            <input
              id="priceTl"
              name="priceTl"
              type="number"
              step="0.01"
              min={1}
              required
              value={priceTl}
              onChange={(e) => setPriceTl(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="salePriceTl" className={labelCls}>
              Kampanyalı Fiyat (₺ — Opsiyonel)
            </label>
            <input
              id="salePriceTl"
              name="salePriceTl"
              type="number"
              step="0.01"
              min={0}
              value={salePriceTl}
              onChange={(e) => setSalePriceTl(e.target.value)}
              placeholder="Boş bırakılabilir"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="stockQty" className={labelCls}>
              Dükkandaki Stok (Adet) *
            </label>
            <input
              id="stockQty"
              name="stockQty"
              type="number"
              min={0}
              required
              defaultValue={product?.stockQty ?? 1}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="minStockQty" className={labelCls}>
              Kritik Stok Uyarı Sınırı
            </label>
            <input
              id="minStockQty"
              name="minStockQty"
              type="number"
              min={0}
              defaultValue={product?.minStockQty ?? 2}
              className={inputCls}
            />
          </div>
        </div>
      </section>

      {/* 4. Fotoğraflar ve E-Ticaret Vitrin Ayarları */}
      <section className="space-y-4 border border-white/10 bg-[#1b2028] p-5">
        <h2 className="border-b border-white/10 pb-2.5 font-serif text-lg text-white">
          4. Fotoğraf ve Vitrin Yayın Ayarları
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="imageFile" className={labelCls}>
              Bilgisayardan Yeni Fotoğraf Yükle (JPG / PNG / WEBP, maks. 5 MB)
            </label>
            <input
              id="imageFile"
              name="imageFile"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="w-full border border-white/20 bg-[#14181f] p-2 text-xs text-fog file:mr-3 file:border-0 file:bg-brand-600 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white"
            />
          </div>

          <div>
            <label htmlFor="stockStatusOverride" className={labelCls}>
              Müşteriye Gösterilecek Stok Etiketi
            </label>
            <select
              id="stockStatusOverride"
              name="stockStatusOverride"
              defaultValue={product?.stockStatusOverride ?? ""}
              className={inputCls}
            >
              <option value="" className="bg-[#14181f]">
                Otomatik (Stok &gt; 0 ise Stokta, 0 ise Tükendi)
              </option>
              <option value="ask_store" className="bg-[#14181f]">
                Her zaman &quot;Mağazaya Sorun&quot; göster
              </option>
              <option value="in_stock" className="bg-[#14181f]">
                Manuel &quot;Stokta&quot; göster
              </option>
              <option value="out_of_stock" className="bg-[#14181f]">
                Manuel &quot;Tükendi&quot; göster
              </option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="imageUrlsText" className={labelCls}>
            Mevcut Görsel Adresleri (Her satıra bir görsel yolu)
          </label>
          <textarea
            id="imageUrlsText"
            name="imageUrlsText"
            rows={2}
            defaultValue={product?.images.join("\n") ?? ""}
            placeholder="/images/demo-halilar/hali-01.png"
            className={inputCls}
          />
        </div>

        <div className="flex flex-wrap gap-6 pt-2 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-2 text-white">
            <input
              type="checkbox"
              name="isPublished"
              defaultChecked={product ? product.isPublished : true}
              className="size-4 accent-brand-600"
            />
            <span>Müşteri vitrininde (web sitesinde) yayınla</span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 text-white">
            <input
              type="checkbox"
              name="isFeatured"
              defaultChecked={product ? product.isFeatured : false}
              className="size-4 accent-brand-600"
            />
            <span>Ana sayfa &quot;Öne Çıkan Halılar&quot; alanında göster</span>
          </label>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 bg-brand-600 px-6 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase hover:bg-brand-700 disabled:opacity-50"
        >
          <Save aria-hidden className="size-4" />
          {isPending
            ? "Kaydediliyor..."
            : product
              ? "Değişiklikleri Kaydet"
              : "Yeni Halıyı Kaydet"}
        </button>

        <Link
          href="/admin/urunler"
          className="border border-white/20 px-5 py-3 text-xs text-fog hover:text-white"
        >
          Listeye Dön
        </Link>
      </div>
    </form>
  );
}
