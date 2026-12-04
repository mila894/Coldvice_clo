// COLDVICE — the one shared product database.
// The storefront and the admin both talk to this Store interface, so there
// is exactly one source of truth for products, inventory, orders,
// subscribers, discount codes and suppliers.
//
// Two implementations:
//  - PostgresStore — Vercel Postgres (free tier), used when POSTGRES_URL is set.
//  - FileStore     — local JSON files under ./data, used for local development
//                    when no database is configured. Dev-only: on Vercel the
//                    filesystem is ephemeral, so production MUST set POSTGRES_URL.

import type {
  DiscountCode,
  InventoryEvent,
  Order,
  OrderItem,
  Product,
  ProductInput,
  ProductStatus,
  StoreSettings,
  Subscriber,
  Supplier,
} from './types';

export interface DiscountValidation {
  valid: boolean;
  percent: number;
  reason: string | null;
}

export interface CreateOrderInput {
  items: OrderItem[];
  customerEmail: string;
  discountCode: string | null;
}

export interface SupplierImportInput {
  url: string;
  supplierName: string;
  productTitle: string;
  purchasePrice: number;
  currency: string;
  moq: number;
  shippingCost: number;
  notes: string;
}

export interface Store {
  // Products
  listProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | null>;
  getProductBySlug(slug: string): Promise<Product | null>;
  createProduct(input: ProductInput): Promise<Product>;
  updateProduct(id: string, patch: Partial<ProductInput>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  setProductStatus(id: string, status: ProductStatus): Promise<Product>;
  setPublishAt(id: string, publishAt: string | null): Promise<Product>;

  // Inventory — server-side validation: never negative, never oversell.
  adjustStock(
    productId: string,
    size: string,
    delta: number,
    reason: string,
    by: string,
  ): Promise<{ product: Product; event: InventoryEvent }>;
  listInventoryEvents(productId?: string): Promise<InventoryEvent[]>;

  // Orders
  listOrders(): Promise<Order[]>;
  createOrder(input: CreateOrderInput): Promise<Order>;

  // Subscribers + discount codes
  listSubscribers(): Promise<Subscriber[]>;
  /** Adds a subscriber; if the email already exists, returns the existing record (no duplicate). */
  addSubscriber(
    email: string,
    source: 'popup' | 'registry',
  ): Promise<{ subscriber: Subscriber; isNew: boolean }>;
  listDiscounts(): Promise<DiscountCode[]>;
  createDiscount(code: DiscountCode): Promise<DiscountCode>;
  validateDiscount(code: string, email: string): Promise<DiscountValidation>;
  markDiscountUsed(code: string, email: string): Promise<void>;

  // Suppliers / Alibaba imports
  listSuppliers(): Promise<Supplier[]>;
  createSupplierImport(input: SupplierImportInput): Promise<{
    supplier: Supplier;
    draftProduct: Product;
  }>;

  // Settings
  getSettings(): Promise<StoreSettings>;
  updateSettings(patch: Partial<StoreSettings>): Promise<StoreSettings>;
}

let cached: Store | null = null;

export async function getStore(): Promise<Store> {
  if (cached) return cached;
  if (process.env.POSTGRES_URL) {
    const { PostgresStore } = await import('./db-postgres');
    cached = new PostgresStore();
  } else {
    const { FileStore } = await import('./db-file');
    cached = new FileStore();
  }
  return cached;
}

/** Which backend is active — shown in the admin so the owner always knows. */
export function storeBackend(): 'postgres' | 'file' {
  return process.env.POSTGRES_URL ? 'postgres' : 'file';
}
