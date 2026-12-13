import { requireAdminUser } from "@/features/auth/session";
import { readLocalDb } from "@/lib/local-db";
import type { AdminProduct } from "@/types/admin";
import type { Category } from "@/types/product";

/**
 * Staff rolü için alış maliyetini (`costKurus`) maskeler.
 */
function sanitizeForRole(
  product: AdminProduct,
  isOwner: boolean
): AdminProduct {
  if (isOwner) return product;
  return {
    ...product,
    costKurus: 0,
  };
}

export async function getAdminProducts(options?: {
  includeArchived?: boolean;
}): Promise<AdminProduct[]> {
  const user = await requireAdminUser();
  const isOwner = user.role === "owner";
  const db = readLocalDb();
  return db.products
    .filter((p) => (options?.includeArchived ? true : !p.isArchived))
    .map((p) => sanitizeForRole(p, isOwner));
}

export async function getAdminProductById(
  id: string
): Promise<AdminProduct | undefined> {
  const user = await requireAdminUser();
  const isOwner = user.role === "owner";
  const found = readLocalDb().products.find((p) => p.id === id);
  return found ? sanitizeForRole(found, isOwner) : undefined;
}

export async function getAdminCategories(): Promise<Category[]> {
  await requireAdminUser();
  return readLocalDb().categories;
}
