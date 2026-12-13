"use client";

import { useState } from "react";
import { Check, FolderKanban, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/features/products/admin-actions";
import type { Category } from "@/types/product";

export interface CategoryWithCount extends Category {
  productCount: number;
}

export function CategoryCrudPanel({
  categories,
  isOwner,
}: {
  categories: CategoryWithCount[];
  isOwner: boolean;
}) {
  const [editingSlug, setEditingSlug] = useState<string | null>(null);

  return (
    <section className="space-y-4 border border-white/10 bg-[#1b2028] p-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <FolderKanban aria-hidden className="size-4 text-brand-500" />
          <h2 className="font-serif text-lg text-white">
            Halı Kategorileri Yönetimi ({categories.length})
          </h2>
        </div>
        <span className="text-[11px] text-muted">
          Kategori ekleme, isim/açıklama düzenleme ve boş kategori silme
        </span>
      </div>

      {/* Yeni Kategori Ekleme */}
      <form
        action={createCategoryAction}
        className="grid gap-3 border border-white/10 bg-[#151920] p-3.5 sm:grid-cols-7"
      >
        <input
          name="name"
          required
          minLength={2}
          placeholder="Yeni kategori adı (Ör: El Dokuma Halılar)"
          className="border border-white/20 bg-[#10141a] px-3 py-2 text-xs text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:col-span-2"
        />
        <input
          name="description"
          placeholder="Kısa kategori vitrin açıklaması"
          className="border border-white/20 bg-[#10141a] px-3 py-2 text-xs text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:col-span-4"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
        >
          <Plus aria-hidden className="size-3.5" />
          Ekle
        </button>
      </form>

      {/* Mevcut Kategoriler Listesi */}
      <div className="divide-y divide-white/10">
        {categories.map((cat) => {
          const isEditing = editingSlug === cat.slug;

          if (isEditing) {
            return (
              <form
                key={cat.slug}
                action={async (fd) => {
                  await updateCategoryAction(fd);
                  setEditingSlug(null);
                }}
                className="grid gap-2.5 py-3 sm:grid-cols-8 sm:items-center"
              >
                <input type="hidden" name="slug" value={cat.slug} />
                <input
                  name="name"
                  required
                  defaultValue={cat.name}
                  className="border border-brand-500/50 bg-[#13171e] px-2.5 py-1.5 text-xs text-white sm:col-span-2"
                />
                <input
                  name="description"
                  defaultValue={cat.description ?? ""}
                  placeholder="Kategori açıklaması"
                  className="border border-white/20 bg-[#13171e] px-2.5 py-1.5 text-xs text-white sm:col-span-4"
                />
                <div className="flex items-center justify-end gap-1.5 sm:col-span-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 bg-emerald-700 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-emerald-600"
                  >
                    <Check aria-hidden className="size-3" />
                    Kaydet
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingSlug(null)}
                    className="inline-flex items-center gap-1 border border-white/15 px-2.5 py-1.5 text-[11px] text-fog hover:text-white"
                  >
                    <X aria-hidden className="size-3" />
                    İptal
                  </button>
                </div>
              </form>
            );
          }

          return (
            <div
              key={cat.slug}
              className="flex flex-col justify-between gap-2 py-2.5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-white">{cat.name}</span>
                  <code className="font-mono text-[10px] text-muted">
                    /{cat.slug}
                  </code>
                  <span className="border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-fog tabular-nums">
                    {cat.productCount} halı
                  </span>
                </div>
                {cat.description && (
                  <p className="mt-0.5 text-[11px] text-muted">
                    {cat.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditingSlug(cat.slug)}
                  className="inline-flex items-center gap-1 border border-white/15 bg-white/[0.03] px-2.5 py-1 text-[11px] text-fog hover:bg-white/10 hover:text-white"
                >
                  <Pencil aria-hidden className="size-3" />
                  Düzenle
                </button>

                {isOwner && (
                  <form action={deleteCategoryAction}>
                    <input type="hidden" name="slug" value={cat.slug} />
                    <button
                      type="submit"
                      disabled={cat.productCount > 0}
                      title={
                        cat.productCount > 0
                          ? "İçinde halı bulunan kategori silinemez; önce halıların kategorisini değiştirin."
                          : "Kategoriyi sil"
                      }
                      className="inline-flex items-center border border-red-400/25 bg-red-950/20 p-1 text-red-300 hover:bg-red-950/50 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Trash2 aria-hidden className="size-3.5" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
