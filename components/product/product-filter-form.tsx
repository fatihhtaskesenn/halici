import Link from "next/link";
import { Search } from "lucide-react";
import type { Category, ProductFilters } from "@/types/product";

interface Props {
  categories: Category[];
  colors: string[];
  values: ProductFilters;
}

const labelClass =
  "mb-1.5 block text-[11px] font-medium tracking-[0.18em] text-muted uppercase";
const fieldClass =
  "w-full border-0 border-b border-white/25 bg-transparent px-0 py-2.5 text-base text-chalk placeholder:text-muted focus:border-brand-500 focus:outline-none sm:py-2 sm:text-sm";
const optionClass = "bg-paper text-chalk";

/** Sunucu tarafında çalışan GET formu: JavaScript gerektirmez, URL paylaşılabilir. */
export function ProductFilterForm({ categories, colors, values }: Props) {
  return (
    <form
      method="get"
      action="/urunler"
      className="grid gap-x-6 gap-y-5 border-y border-line bg-white/[0.02] px-5 py-6 sm:grid-cols-2 lg:grid-cols-5"
    >
      <div className="lg:col-span-2">
        <label htmlFor="q" className={labelClass}>
          Ara (ad, kod, renk)
        </label>
        <input
          id="q"
          name="q"
          type="search"
          maxLength={80}
          defaultValue={values.q ?? ""}
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="kategori" className={labelClass}>
          Kategori
        </label>
        <select
          id="kategori"
          name="kategori"
          defaultValue={values.kategori ?? ""}
          className={fieldClass}
        >
          <option value="" className={optionClass}>
            Tümü
          </option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug} className={optionClass}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="renk" className={labelClass}>
          Renk
        </label>
        <select
          id="renk"
          name="renk"
          defaultValue={values.renk ?? ""}
          className={fieldClass}
        >
          <option value="" className={optionClass}>
            Tümü
          </option>
          {colors.map((c) => (
            <option key={c} value={c} className={optionClass}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="sirala" className={labelClass}>
          Sıralama
        </label>
        <select
          id="sirala"
          name="sirala"
          defaultValue={values.sirala ?? ""}
          className={fieldClass}
        >
          <option value="" className={optionClass}>
            Varsayılan
          </option>
          <option value="cok-satan" className={optionClass}>
            Çok Satanlar
          </option>
          <option value="fiyat-artan" className={optionClass}>
            Fiyat: düşükten yükseğe
          </option>
          <option value="fiyat-azalan" className={optionClass}>
            Fiyat: yüksekten düşüğe
          </option>
        </select>
      </div>
      <div className="flex flex-col items-stretch gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-5 lg:col-span-5">
        <button type="submit" className="btn-primary w-full sm:w-auto">
          <Search aria-hidden className="size-4" />
          Filtrele
        </button>
        <Link
          href="/urunler"
          className="py-2 text-center text-[11px] font-medium tracking-[0.2em] text-fog uppercase hover:text-white sm:py-0"
        >
          Temizle
        </Link>
      </div>
    </form>
  );
}
