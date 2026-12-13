import type {
  KurusAmount,
  PublicStockStatus,
  UserRole,
} from "@/types/common";
import type { Category } from "@/types/product";

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isDemoPreview: boolean;
}

export type InventoryMovementType =
  | "purchase"
  | "sale"
  | "return"
  | "adjustment"
  | "damage";

export type PaymentMethod = "cash" | "card" | "transfer" | "other";

export type SaleStatus = "completed" | "cancelled" | "returned";

export type StockDisplayMode = "status_only" | "ask_when_low";

export type MarketplacePlatformId =
  | "trendyol"
  | "hepsiburada"
  | "n11"
  | "amazon_tr"
  | "ciceksepeti";

export interface MarketplaceConnection {
  platform: MarketplacePlatformId;
  displayName: string;
  subtitle: string;
  accentHex: string;
  sellerIdLabel: string;
  apiKeyLabel: string;
  apiSecretLabel: string;
  isConnected: boolean;
  isActive: boolean;
  storeTitle: string;
  sellerId: string;
  /** Yalnızca sunucu tarafında saklanır; istemciye maskeli gönderilir */
  apiKey: string;
  apiSecret: string;
  commissionRatePct: number;
  priceMarkupPct: number;
  shippingFeeKurus: KurusAmount;
  stockSafetyBuffer: number;
  prepTimeDays: number;
  shippingTemplate: string;
  skuPrefix: string;
  autoSyncStock: boolean;
  autoSyncPrice: boolean;
  onlyPublishedProducts: boolean;
  syncedProductCount: number;
  lastPreparedAt?: string;
}

export interface SanitizedMarketplaceConnection
  extends Omit<MarketplaceConnection, "apiKey" | "apiSecret"> {
  maskedApiKey: string;
  hasApiSecret: boolean;
}

/**
 * Yönetim panelinde kullanılan tam halı / ürün kaydı.
 * Alış maliyeti (`costKurus`), stok miktarı (`stockQty`) ve tedarikçi bilgileri
 * YALNIZCA yetkili admin tarafında kullanılır; public vitrine gönderilmez.
 */
export interface AdminProduct {
  id: string;
  slug: string;
  sku: string;
  barcode: string;
  name: string;
  categorySlug: string;
  brand: string;
  widthCm: number;
  lengthCm: number;
  /** Hav yüksekliği (mm) — ör. 10, 12, 6 (kilim için 3) */
  pileHeightMm: number;
  /** İplik / dokuma materyali */
  material: string;
  color: string;
  tone: string;
  pattern: string;
  /** Mağaza / depo içi konum (ör. "Askı A-01", "Orta Stant S-02", "Depo Raf D-03") */
  rackLocation: string;
  supplierName: string;
  description: string;
  costKurus: KurusAmount;
  priceKurus: KurusAmount;
  salePriceKurus?: KurusAmount;
  stockQty: number;
  minStockQty: number;
  /** Manuel vitrin stok etiketi seçimi (boşsa stok adedine göre otomatik hesaplanır) */
  stockStatusOverride?: PublicStockStatus;
  isPublished: boolean;
  isFeatured: boolean;
  isArchived: boolean;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  movementType: InventoryMovementType;
  deltaQty: number;
  previousQty: number;
  nextQty: number;
  unitCostKurus?: KurusAmount;
  referenceSaleId?: string;
  note: string;
  actorName: string;
  createdAt: string;
}

export interface SaleItemSnapshot {
  id: string;
  productId: string;
  productNameSnapshot: string;
  skuSnapshot: string;
  sizeSnapshot: string;
  quantity: number;
  unitCostSnapshotKurus: KurusAmount;
  unitPriceSnapshotKurus: KurusAmount;
  lineTotalKurus: KurusAmount;
}

export interface SaleRecord {
  id: string;
  receiptNo: string;
  status: SaleStatus;
  paymentMethod: PaymentMethod;
  subtotalKurus: KurusAmount;
  discountKurus: KurusAmount;
  totalKurus: KurusAmount;
  totalCostSnapshotKurus: KurusAmount;
  customerName: string;
  customerPhone: string;
  note: string;
  soldByName: string;
  cancelledReason?: string;
  items: SaleItemSnapshot[];
  soldAt: string;
  updatedAt: string;
}

export interface ExpenseRecord {
  id: string;
  category: string;
  amountKurus: KurusAmount;
  paymentMethod: PaymentMethod;
  expenseDate: string;
  description: string;
  isCancelled: boolean;
  createdByName: string;
  createdAt: string;
}

export interface SupplierRecord {
  id: string;
  name: string;
  contactName: string;
  phone: string;
  city: string;
  notes: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StaffMemberRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  title: string;
  role: UserRole;
  isActive: boolean;
  /** Yalnızca sunucuda saklanır (scrypt$salt$hash); istemciye gönderilmez */
  passwordHash: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface SanitizedStaffMember
  extends Omit<StaffMemberRecord, "passwordHash"> {
  completedSalesCount: number;
  completedSalesRevenueKurus: KurusAmount;
}

export interface AuditLogRecord {
  id: string;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  actorName: string;
  createdAt: string;
}

export interface DynamicStoreSettings {
  storeName: string;
  tagline: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  mapUrl: string;
  mapEmbedUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  workingHoursText: string;
  stockDisplayMode: StockDisplayMode;
  isDemo: boolean;
  updatedAt: string;
}

export interface LocalStoreDatabase {
  version: number;
  settings: DynamicStoreSettings;
  categories: Category[];
  products: AdminProduct[];
  movements: InventoryMovement[];
  sales: SaleRecord[];
  expenses: ExpenseRecord[];
  marketplaces: MarketplaceConnection[];
  staffMembers: StaffMemberRecord[];
  suppliers: SupplierRecord[];
  auditLogs: AuditLogRecord[];
}
