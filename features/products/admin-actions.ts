"use server";

import crypto from "crypto";
import { mkdirSync, writeFileSync } from "fs";
import path from "path";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminUser, requireOwnerUser } from "@/features/auth/session";
import { tlToKurus } from "@/lib/format";
import { mutateLocalDb } from "@/lib/local-db";
import type { AdminProduct } from "@/types/admin";
import type { PublicStockStatus } from "@/types/common";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function slugifyTR(text: string): string {
  const map: Record<string, string> = {
    ç: "c",
    Ç: "c",
    ğ: "g",
    Ğ: "g",
    ı: "i",
    İ: "i",
    ö: "o",
    Ö: "o",
    ş: "s",
    Ş: "s",
    ü: "u",
    Ü: "u",
  };
  return text
    .split("")
    .map((ch) => map[ch] ?? ch)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const productFormSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(2, "Halı adı en az 2 karakter olmalıdır.").max(140),
  sku: z
    .string()
    .trim()
    .min(2, "Ürün / SKU kodu zorunludur.")
    .max(40)
    .transform((s) => s.toUpperCase()),
  barcode: z.string().trim().max(40),
  categorySlug: z.string().trim().min(1, "Kategori seçimi zorunludur."),
  brand: z.string().trim().max(80),
  widthCm: z.coerce
    .number()
    .int()
    .min(20, "En en az 20 cm olmalıdır.")
    .max(1500, "En değeri çok yüksek."),
  lengthCm: z.coerce
    .number()
    .int()
    .min(20, "Boy en az 20 cm olmalıdır.")
    .max(3000, "Boy değeri çok yüksek."),
  pileHeightMm: z.coerce.number().min(0).max(80),
  material: z.string().trim().min(2, "İplik / materyal bilgisi girin.").max(80),
  color: z.string().trim().min(2, "Renk bilgisi girin.").max(50),
  pattern: z.string().trim().max(80),
  rackLocation: z.string().trim().max(80),
  supplierName: z.string().trim().max(100),
  description: z.string().trim().max(1500),
  costTl: z.coerce.number().min(0, "Alış maliyeti negatif olamaz.").max(10_000_000),
  priceTl: z.coerce
    .number()
    .min(1, "Satış fiyatı en az 1 TL olmalıdır.")
    .max(10_000_000),
  salePriceTl: z.string().trim(),
  stockQty: z.coerce
    .number()
    .int()
    .min(0, "Stok miktarı negatif olamaz.")
    .max(100_000),
  minStockQty: z.coerce.number().int().min(0).max(10_000),
  stockStatusOverride: z.enum(["", "in_stock", "out_of_stock", "ask_store"]),
  imageUrlsText: z.string().trim().max(2000),
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
});

export interface ProductActionResult {
  ok: boolean;
  message: string;
  productId?: string;
}

async function handleImageUpload(file: File | null): Promise<string | null> {
  if (!file || file.size === 0) return null;
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Yalnızca JPG, PNG veya WEBP görsel yüklenebilir.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Görsel boyutu en fazla 5 MB olabilir.");
  }

  const ext =
    file.type === "image/png"
      ? ".png"
      : file.type === "image/webp"
        ? ".webp"
        : ".jpg";
  const filename = `hali-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  mkdirSync(uploadDir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  writeFileSync(path.join(uploadDir, filename), buffer);
  return `/uploads/${filename}`;
}

function revalidateAllCatalogPaths(slug?: string) {
  revalidatePath("/");
  revalidatePath("/urunler");
  revalidatePath("/koleksiyonlar");
  revalidatePath("/cok-satanlar");
  if (slug) {
    revalidatePath(`/urunler/${slug}`);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/urunler");
  revalidatePath("/admin/vitrin");
  revalidatePath("/admin/stok");
  revalidatePath("/admin/satislar");
}

export async function saveProductAction(
  _prev: ProductActionResult,
  formData: FormData
): Promise<ProductActionResult> {
  const user = await requireAdminUser();
  const isOwner = user.role === "owner";

  const parsed = productFormSchema.safeParse({
    id: formData.get("id") ? String(formData.get("id")) : undefined,
    name: formData.get("name") ?? "",
    sku: formData.get("sku") ?? "",
    barcode: formData.get("barcode") ?? "",
    categorySlug: formData.get("categorySlug") ?? "",
    brand: formData.get("brand") ?? "",
    widthCm: formData.get("widthCm") ?? 0,
    lengthCm: formData.get("lengthCm") ?? 0,
    pileHeightMm: formData.get("pileHeightMm") ?? 10,
    material: formData.get("material") ?? "",
    color: formData.get("color") ?? "",
    pattern: formData.get("pattern") ?? "",
    rackLocation: formData.get("rackLocation") ?? "",
    supplierName: formData.get("supplierName") ?? "",
    description: formData.get("description") ?? "",
    costTl: formData.get("costTl") ?? 0,
    priceTl: formData.get("priceTl") ?? 0,
    salePriceTl: formData.get("salePriceTl") ?? "",
    stockQty: formData.get("stockQty") ?? 0,
    minStockQty: formData.get("minStockQty") ?? 2,
    stockStatusOverride: formData.get("stockStatusOverride") ?? "",
    imageUrlsText: formData.get("imageUrlsText") ?? "",
    isPublished: formData.get("isPublished") === "on",
    isFeatured: formData.get("isFeatured") === "on",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Ürün alanları geçersiz.",
    };
  }

  const data = parsed.data;
  const priceKurus = tlToKurus(data.priceTl);
  let salePriceKurus: number | undefined;
  if (data.salePriceTl !== "") {
    const parsedSale = Number(data.salePriceTl.replace(",", "."));
    if (!Number.isFinite(parsedSale) || parsedSale <= 0) {
      return { ok: false, message: "Kampanyalı fiyat geçerli bir sayı olmalıdır." };
    }
    salePriceKurus = tlToKurus(parsedSale);
    if (salePriceKurus >= priceKurus) {
      return {
        ok: false,
        message: "Kampanyalı fiyat normal satış fiyatından düşük olmalıdır.",
      };
    }
  }

  let uploadedUrl: string | null = null;
  try {
    const rawFile = formData.get("imageFile");
    if (rawFile instanceof File && rawFile.size > 0) {
      uploadedUrl = await handleImageUpload(rawFile);
    }
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Görsel yüklenemedi.",
    };
  }

  const urlLines = data.imageUrlsText
    .split(/\r?\n|,/)
    .map((u) => u.trim())
    .filter(Boolean);
  const images = uploadedUrl ? [uploadedUrl, ...urlLines] : urlLines;

  const nowIso = new Date().toISOString();

  const result = mutateLocalDb<ProductActionResult>((db) => {
    const duplicateSku = db.products.find(
      (p) => p.sku.toUpperCase() === data.sku && p.id !== data.id
    );
    if (duplicateSku) {
      return {
        ok: false,
        message: `"${data.sku}" SKU kodu başka bir halıda kullanılıyor.`,
      };
    }

    const override: PublicStockStatus | undefined =
      data.stockStatusOverride === "" ? undefined : data.stockStatusOverride;

    if (data.id) {
      const existing = db.products.find((p) => p.id === data.id);
      if (!existing) {
        return { ok: false, message: "Düzenlenecek ürün bulunamadı." };
      }

      const prevQty = existing.stockQty;
      existing.name = data.name;
      existing.sku = data.sku;
      existing.barcode = data.barcode;
      existing.categorySlug = data.categorySlug;
      existing.brand = data.brand;
      existing.widthCm = data.widthCm;
      existing.lengthCm = data.lengthCm;
      existing.pileHeightMm = data.pileHeightMm;
      existing.material = data.material;
      existing.color = data.color;
      existing.pattern = data.pattern;
      existing.rackLocation = data.rackLocation;
      existing.supplierName = data.supplierName;
      existing.description = data.description;
      if (isOwner) {
        existing.costKurus = tlToKurus(data.costTl);
      }
      existing.priceKurus = priceKurus;
      existing.salePriceKurus = salePriceKurus;
      existing.stockQty = data.stockQty;
      existing.minStockQty = data.minStockQty;
      existing.stockStatusOverride = override;
      existing.isPublished = data.isPublished;
      existing.isFeatured = data.isFeatured;
      if (images.length > 0) {
        existing.images = images;
      }
      existing.updatedAt = nowIso;

      if (prevQty !== data.stockQty) {
        db.movements.unshift({
          id: `mov-${crypto.randomUUID()}`,
          productId: existing.id,
          productName: existing.name,
          productSku: existing.sku,
          movementType: "adjustment",
          deltaQty: data.stockQty - prevQty,
          previousQty: prevQty,
          nextQty: data.stockQty,
          note: "Ürün kartı üzerinden stok miktarı güncellendi",
          actorName: user.fullName,
          createdAt: nowIso,
        });
      }

      db.auditLogs.unshift({
        id: `aud-${crypto.randomUUID()}`,
        action: "PRODUCT_UPDATE",
        entityType: "product",
        entityId: existing.id,
        summary: `${existing.sku} — ${existing.name} güncellendi.`,
        actorName: user.fullName,
        createdAt: nowIso,
      });

      return {
        ok: true,
        message: "Halı bilgileri güncellendi ve vitrin yenilendi.",
        productId: existing.id,
      };
    }

    const baseSlug =
      slugifyTR(`${data.name}-${data.sku}`) || `hali-${Date.now()}`;
    let uniqueSlug = baseSlug;
    let suffix = 2;
    while (db.products.some((p) => p.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${suffix++}`;
    }

    const newProduct: AdminProduct = {
      id: `prd-${crypto.randomUUID()}`,
      slug: uniqueSlug,
      sku: data.sku,
      barcode: data.barcode,
      name: data.name,
      categorySlug: data.categorySlug,
      brand: data.brand,
      widthCm: data.widthCm,
      lengthCm: data.lengthCm,
      pileHeightMm: data.pileHeightMm,
      material: data.material,
      color: data.color,
      tone: "#4b4c4e",
      pattern: data.pattern,
      rackLocation: data.rackLocation,
      supplierName: data.supplierName,
      description: data.description,
      costKurus: isOwner ? tlToKurus(data.costTl) : 0,
      priceKurus,
      salePriceKurus,
      stockQty: data.stockQty,
      minStockQty: data.minStockQty,
      stockStatusOverride: override,
      isPublished: data.isPublished,
      isFeatured: data.isFeatured,
      isArchived: false,
      images,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.products.unshift(newProduct);

    if (newProduct.stockQty > 0) {
      db.movements.unshift({
        id: `mov-${crypto.randomUUID()}`,
        productId: newProduct.id,
        productName: newProduct.name,
        productSku: newProduct.sku,
        movementType: "purchase",
        deltaQty: newProduct.stockQty,
        previousQty: 0,
        nextQty: newProduct.stockQty,
        unitCostKurus: newProduct.costKurus,
        note: "Yeni halı kartı açılış stoku",
        actorName: user.fullName,
        createdAt: nowIso,
      });
    }

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "PRODUCT_CREATE",
      entityType: "product",
      entityId: newProduct.id,
      summary: `${newProduct.sku} — ${newProduct.name} eklendi.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });

    return {
      ok: true,
      message: "Yeni halı başarıyla kaydedildi.",
      productId: newProduct.id,
    };
  });

  if (result.ok) {
    revalidateAllCatalogPaths();
  }

  return result;
}

export async function toggleProductVitrinFieldAction(formData: FormData) {
  const user = await requireAdminUser();
  const productId = String(formData.get("productId") ?? "");
  const field = String(formData.get("field") ?? "");

  if (!productId || (field !== "isPublished" && field !== "isFeatured")) {
    return;
  }

  let slug: string | undefined;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const product = db.products.find((p) => p.id === productId);
    if (!product) return;
    slug = product.slug;
    if (field === "isPublished") {
      product.isPublished = !product.isPublished;
    } else {
      product.isFeatured = !product.isFeatured;
    }
    product.updatedAt = nowIso;

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "VITRIN_TOGGLE",
      entityType: "product",
      entityId: product.id,
      summary: `${product.sku} için ${
        field === "isPublished" ? "vitrin yayını" : "öne çıkan durumu"
      } değiştirildi.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidateAllCatalogPaths(slug);
}

export async function toggleArchiveProductAction(formData: FormData) {
  const user = await requireAdminUser();
  const productId = String(formData.get("productId") ?? "");
  if (!productId) return;

  let slug: string | undefined;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const product = db.products.find((p) => p.id === productId);
    if (!product) return;
    slug = product.slug;
    product.isArchived = !product.isArchived;
    if (product.isArchived) {
      product.isPublished = false;
    }
    product.updatedAt = nowIso;

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: product.isArchived ? "PRODUCT_ARCHIVE" : "PRODUCT_RESTORE",
      entityType: "product",
      entityId: product.id,
      summary: `${product.sku} ${
        product.isArchived ? "arşivlendi" : "arşivden çıkarıldı"
      }.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidateAllCatalogPaths(slug);
}

export async function duplicateProductAction(formData: FormData) {
  const user = await requireAdminUser();
  const productId = String(formData.get("productId") ?? "");
  if (!productId) return;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const src = db.products.find((p) => p.id === productId);
    if (!src) return;

    let copySku = `${src.sku}-KOPYA`;
    let idx = 2;
    while (db.products.some((p) => p.sku.toUpperCase() === copySku.toUpperCase())) {
      copySku = `${src.sku}-KOPYA${idx++}`;
    }

    const baseSlug = slugifyTR(`${src.name}-${copySku}`) || `hali-${Date.now()}`;
    let uniqueSlug = baseSlug;
    let sIdx = 2;
    while (db.products.some((p) => p.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${sIdx++}`;
    }

    const cloned: AdminProduct = {
      ...src,
      id: `prd-${crypto.randomUUID()}`,
      slug: uniqueSlug,
      sku: copySku,
      barcode: "",
      name: `${src.name} (Kopya)`,
      stockQty: 0,
      isPublished: false,
      isFeatured: false,
      isArchived: false,
      images: [...src.images],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.products.unshift(cloned);
    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "PRODUCT_DUPLICATE",
      entityType: "product",
      entityId: cloned.id,
      summary: `${src.sku} kopyalanarak ${cloned.sku} oluşturuldu.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidateAllCatalogPaths();
}

export async function quickUpdateProductRowAction(formData: FormData) {
  const user = await requireAdminUser();
  const productId = String(formData.get("productId") ?? "");
  const rawPrice = Number(
    String(formData.get("priceTl") ?? "0").replace(",", ".")
  );
  const rawStock = Number(formData.get("stockQty") ?? 0);
  const rackLocation = String(formData.get("rackLocation") ?? "")
    .trim()
    .slice(0, 80);

  if (
    !productId ||
    !Number.isFinite(rawPrice) ||
    rawPrice < 1 ||
    !Number.isInteger(rawStock) ||
    rawStock < 0
  ) {
    return;
  }

  let slug: string | undefined;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const product = db.products.find((p) => p.id === productId);
    if (!product) return;
    slug = product.slug;

    const prevQty = product.stockQty;
    product.priceKurus = tlToKurus(rawPrice);
    if (
      product.salePriceKurus !== undefined &&
      product.salePriceKurus >= product.priceKurus
    ) {
      product.salePriceKurus = undefined;
    }
    product.stockQty = rawStock;
    product.rackLocation = rackLocation;
    product.updatedAt = nowIso;

    if (prevQty !== rawStock) {
      db.movements.unshift({
        id: `mov-${crypto.randomUUID()}`,
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        movementType: "adjustment",
        deltaQty: rawStock - prevQty,
        previousQty: prevQty,
        nextQty: rawStock,
        note: "Katalog satır içi hızlı stok düzeltmesi",
        actorName: user.fullName,
        createdAt: nowIso,
      });
    }

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "PRODUCT_QUICK_UPDATE",
      entityType: "product",
      entityId: product.id,
      summary: `${product.sku} hızlı satır güncellemesi yapıldı (Stok: ${rawStock}).`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidateAllCatalogPaths(slug);
}

export async function deleteProductAction(formData: FormData) {
  const user = await requireOwnerUser();
  const productId = String(formData.get("productId") ?? "");
  if (!productId) return;

  let slug: string | undefined;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const target = db.products.find((p) => p.id === productId);
    if (!target) return;
    slug = target.slug;

    const usedInSales = db.sales.some((s) =>
      s.items.some((it) => it.productId === productId)
    );

    if (usedInSales) {
      // Master Rules §10 gereği geçmiş satışta kullanılan ürün finansal bütünlük için arşivlenir
      target.isArchived = true;
      target.isPublished = false;
      target.updatedAt = nowIso;
      db.auditLogs.unshift({
        id: `aud-${crypto.randomUUID()}`,
        action: "PRODUCT_SAFE_ARCHIVE",
        entityType: "product",
        entityId: target.id,
        summary: `${target.sku} geçmiş satış fişlerinde bulunduğu için kalıcı silme yerine arşivlendi.`,
        actorName: user.fullName,
        createdAt: nowIso,
      });
      return;
    }

    db.products = db.products.filter((p) => p.id !== productId);
    db.movements = db.movements.filter((m) => m.productId !== productId);
    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "PRODUCT_DELETE",
      entityType: "product",
      entityId: productId,
      summary: `${target.sku} — ${target.name} kalıcı olarak silindi.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidateAllCatalogPaths(slug);
}

export async function createCategoryAction(formData: FormData) {
  const user = await requireAdminUser();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (name.length < 2) return;

  const slug = slugifyTR(name);
  if (!slug) return;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    if (db.categories.some((c) => c.slug === slug)) return;
    db.categories.push({
      slug,
      name: name.slice(0, 60),
      description: description.slice(0, 160),
    });
    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "CATEGORY_CREATE",
      entityType: "category",
      entityId: slug,
      summary: `${name} kategorisi eklendi.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidatePath(`/kategori/${slug}`);
  revalidateAllCatalogPaths();
}

export async function updateCategoryAction(formData: FormData) {
  const user = await requireAdminUser();
  const slug = String(formData.get("slug") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!slug || name.length < 2) return;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const cat = db.categories.find((c) => c.slug === slug);
    if (!cat) return;
    cat.name = name.slice(0, 60);
    cat.description = description.slice(0, 160);
    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "CATEGORY_UPDATE",
      entityType: "category",
      entityId: slug,
      summary: `${cat.name} kategorisi güncellendi.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidatePath(`/kategori/${slug}`);
  revalidateAllCatalogPaths();
}

export async function deleteCategoryAction(formData: FormData) {
  const user = await requireOwnerUser();
  const slug = String(formData.get("slug") ?? "").trim();
  if (!slug) return;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const hasProducts = db.products.some((p) => p.categorySlug === slug);
    if (hasProducts) {
      return;
    }
    const target = db.categories.find((c) => c.slug === slug);
    if (!target) return;

    db.categories = db.categories.filter((c) => c.slug !== slug);
    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "CATEGORY_DELETE",
      entityType: "category",
      entityId: slug,
      summary: `${target.name} kategorisi silindi.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidateAllCatalogPaths();
}
