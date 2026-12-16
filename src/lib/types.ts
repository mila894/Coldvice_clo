// COLDVICE — shared domain types.
// One product database model shared by the storefront and the admin (COLDVICE HQ).

export type ProductStatus =
  | 'Draft'
  | 'Dropping Soon'
  | 'In Stock'
  | 'Low Stock'
  | 'Out of Stock'
  | 'Archived';

export const PRODUCT_STATUSES: ProductStatus[] = [
  'Draft',
  'Dropping Soon',
  'In Stock',
  'Low Stock',
  'Out of Stock',
  'Archived',
];

/** Statuses a product must have to be visible on the public storefront. */
export const VISIBLE_STATUSES: ProductStatus[] = [
  'Dropping Soon',
  'In Stock',
  'Low Stock',
  'Out of Stock',
];

export interface SizeStock {
  size: string;
  stock: number;
}

export interface ProductImage {
  url: string;
  alt: string;
  /** Locked carousel slide label: FRONT / BACK / CORE DETAIL / MODEL … */
  label?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  /** Price in GBP (pounds, e.g. 65.00). */
  price: number;
  /** Original price when discounted, e.g. 80.00. Null when not on sale. */
  compareAt: number | null;
  category: string;
  sizes: SizeStock[];
  /** Product images — admin uploads only. Never stock, model or AI images. */
  images: ProductImage[];
  status: ProductStatus;
  /** ISO timestamp for a scheduled drop. Null = no schedule. */
  publishAt: string | null;
  supplierId: string | null;
  /** True for Alibaba-imported products until the owner confirms it is a COLDVICE product. */
  isSupplierSample: boolean;
  /** True once the owner confirms the product is COLDVICE-branded. Required before publishing a supplier sample. */
  isColdviceBranded: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  name: string;
  description: string;
  price: number;
  compareAt?: number | null;
  category: string;
  sizes: SizeStock[];
  images?: ProductImage[];
  status?: ProductStatus;
  publishAt?: string | null;
  supplierId?: string | null;
  isSupplierSample?: boolean;
  isColdviceBranded?: boolean;
}

export interface InventoryEvent {
  id: string;
  productId: string;
  productName: string;
  size: string;
  /** Positive = stock added, negative = stock removed. */
  delta: number;
  resultingStock: number;
  reason: string;
  by: string;
  createdAt: string;
}

export type OrderStatus = 'pending' | 'awaiting-payment' | 'paid' | 'cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  size: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  number: string;
  items: OrderItem[];
  subtotal: number;
  discountCode: string | null;
  discountAmount: number;
  total: number;
  customerEmail: string;
  status: OrderStatus;
  createdAt: string;
}

export interface Subscriber {
  id: string;
  email: string;
  /** The unique discount code issued to this subscriber. */
  code: string;
  source: 'popup' | 'registry';
  consentedAt: string;
  createdAt: string;
}

export interface DiscountCode {
  id: string;
  code: string;
  /** Percent off, e.g. 20. */
  percent: number;
  /** When true, one customer email can only use the code once. */
  singleUse: boolean;
  usedBy: string[];
  active: boolean;
  expiresAt: string | null;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  /** Original Alibaba product URL. */
  url: string;
  productTitle: string;
  purchasePrice: number;
  currency: string;
  /** Minimum order quantity. */
  moq: number;
  shippingCost: number;
  /** Estimated landed cost per unit: purchasePrice + shippingCost / MOQ. */
  landedCost: number;
  notes: string;
  /** The draft product created from this import, if any. */
  draftProductId: string | null;
  createdAt: string;
}

export interface PopupSettings {
  enabled: boolean;
  /** Seconds after page load before the popup appears. */
  delaySeconds: number;
  /** Days before showing the popup again to the same visitor. */
  frequencyDays: number;
}

export interface InstagramCampaignLink {
  id: string;
  label: string;
  url: string;
}

export interface StoreSettings {
  storeName: string;
  currency: string;
  /** Free UK express shipping above this order total (GBP). */
  freeShippingThreshold: number;
  /** Pre-launch mode: checkout paused, "Notify me" buttons. */
  prelaunch: boolean;
  /** Total stock at or below this counts as low stock. */
  lowStockThreshold: number;
  promoCode: string;
  promoDiscount: number;
  popup: PopupSettings;
  instagramProfileUrl: string;
  instagramCampaignLinks: InstagramCampaignLink[];
}

/** Total stock across all sizes. */
export function totalStock(product: Product): number {
  return product.sizes.reduce((sum, s) => sum + Math.max(0, s.stock), 0);
}

/**
 * Effective status shown to customers. Stock always wins: zero stock is
 * OUT OF STOCK no matter what the stored status says.
 */
export function effectiveStatus(
  product: Product,
  lowStockThreshold: number,
): ProductStatus {
  if (product.status === 'Draft' || product.status === 'Archived') return product.status;
  const stock = totalStock(product);
  if (stock <= 0) return 'Out of Stock';
  if (stock <= lowStockThreshold) return 'Low Stock';
  if (product.status === 'Dropping Soon') return 'Dropping Soon';
  return 'In Stock';
}

/** True when the product may appear on the public storefront right now. */
export function isVisibleOnStorefront(
  product: Product,
  lowStockThreshold: number,
  now: Date = new Date(),
): boolean {
  const status = effectiveStatus(product, lowStockThreshold);
  if (!VISIBLE_STATUSES.includes(status)) return false;
  if (product.publishAt && new Date(product.publishAt).getTime() > now.getTime()) {
    return false;
  }
  return true;
}

export function formatPrice(gbp: number): string {
  return `£${gbp.toFixed(2)}`;
}
