// COLDVICE — FileStore: local JSON-file implementation of the Store.
// Used for local development when POSTGRES_URL is not set.
// DEV ONLY: on Vercel the filesystem is ephemeral, so production must use
// Vercel Postgres (see db-postgres.ts and the README).

import { promises as fs } from 'fs';
import path from 'path';
import { DEFAULT_SETTINGS, SEED_PRODUCTS } from './seed';
import type {
  DiscountCode,
  InventoryEvent,
  Order,
  Product,
  ProductInput,
  ProductStatus,
  StoreSettings,
  Subscriber,
  Supplier,
} from './types';
import { effectiveStatus } from './types';
import {
  generateDiscountCode,
  newId,
  nextOrderNumber,
  normalizeEmail,
  roundMoney,
  slugify,
} from './utils';
import type {
  CreateOrderInput,
  DiscountValidation,
  Store,
  SupplierImportInput,
} from './db';

const DATA_DIR = path.join(process.cwd(), 'data');

type Collection =
  | 'products'
  | 'inventory'
  | 'orders'
  | 'subscribers'
  | 'discounts'
  | 'suppliers';

async function readJson<T>(collection: Collection, fallback: T): Promise<T> {
  const file = path.join(DATA_DIR, `${collection}.json`);
  try {
    const raw = await fs.readFile(file, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(collection: Collection, value: unknown): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const file = path.join(DATA_DIR, `${collection}.json`);
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(value, null, 2), 'utf8');
  await fs.rename(tmp, file);
}

async function readSettings(): Promise<StoreSettings> {
  const file = path.join(DATA_DIR, 'settings.json');
  try {
    const raw = await fs.readFile(file, 'utf8');
    const parsed = JSON.parse(raw) as StoreSettings;
    return { ...DEFAULT_SETTINGS, ...parsed, popup: { ...DEFAULT_SETTINGS.popup, ...(parsed.popup ?? {}) } };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

async function writeSettings(settings: StoreSettings): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const file = path.join(DATA_DIR, 'settings.json');
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(settings, null, 2), 'utf8');
  await fs.rename(tmp, file);
}

function uniqueSlug(base: string, taken: Set<string>): string {
  let slug = base || 'product';
  let n = 2;
  while (taken.has(slug)) {
    slug = `${base}-${n}`;
    n += 1;
  }
  return slug;
}

/** Auto-derive the stock-driven status after a stock change. */
function deriveStatusAfterStockChange(
  product: Product,
  lowStockThreshold: number,
): ProductStatus {
  if (product.status === 'Draft' || product.status === 'Archived' || product.status === 'Dropping Soon') {
    return product.status;
  }
  const stock = product.sizes.reduce((sum, s) => sum + Math.max(0, s.stock), 0);
  if (stock <= 0) return 'Out of Stock';
  if (stock <= lowStockThreshold) return 'Low Stock';
  return 'In Stock';
}

export class FileStore implements Store {
  private async products(): Promise<Product[]> {
    const list = await readJson<Product[]>('products', []);
    if (list.length === 0) {
      // On read-only serverless filesystems (e.g. Netlify) persisting the
      // seed data fails — serve the seed range from memory instead so the
      // storefront still renders without a database.
      try {
        await writeJson('products', SEED_PRODUCTS);
      } catch {
        // Read-only filesystem: keep serving the seed products in memory.
      }
      return SEED_PRODUCTS;
    }
    return list;
  }

  async listProducts(): Promise<Product[]> {
    const list = await this.products();
    return [...list].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async getProduct(id: string): Promise<Product | null> {
    const list = await this.products();
    return list.find((p) => p.id === id) ?? null;
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    const list = await this.products();
    return list.find((p) => p.slug === slug) ?? null;
  }

  async createProduct(input: ProductInput): Promise<Product> {
    const list = await this.products();
    const taken = new Set(list.map((p) => p.slug));
    const now = new Date().toISOString();
    const product: Product = {
      id: newId(),
      slug: uniqueSlug(slugify(input.name), taken),
      name: input.name,
      description: input.description,
      price: roundMoney(input.price),
      compareAt: input.compareAt ?? null,
      category: input.category,
      sizes: input.sizes.map((s) => ({ size: s.size, stock: Math.max(0, Math.floor(s.stock)) })),
      images: input.images ?? [],
      status: input.status ?? 'Draft',
      publishAt: input.publishAt ?? null,
      supplierId: input.supplierId ?? null,
      isSupplierSample: input.isSupplierSample ?? false,
      isColdviceBranded: input.isColdviceBranded ?? true,
      createdAt: now,
      updatedAt: now,
    };
    list.push(product);
    await writeJson('products', list);
    return product;
  }

  async updateProduct(id: string, patch: Partial<ProductInput>): Promise<Product> {
    const list = await this.products();
    const index = list.findIndex((p) => p.id === id);
    if (index === -1) throw new Error('Product not found');
    const current = list[index];
    const updated: Product = {
      ...current,
      ...patch,
      price: patch.price !== undefined ? roundMoney(patch.price) : current.price,
      sizes: patch.sizes
        ? patch.sizes.map((s) => ({ size: s.size, stock: Math.max(0, Math.floor(s.stock)) }))
        : current.sizes,
      updatedAt: new Date().toISOString(),
    };
    list[index] = updated;
    await writeJson('products', list);
    return updated;
  }

  async deleteProduct(id: string): Promise<void> {
    const list = await this.products();
    await writeJson(
      'products',
      list.filter((p) => p.id !== id),
    );
  }

  async setProductStatus(id: string, status: ProductStatus): Promise<Product> {
    const product = await this.getProduct(id);
    if (!product) throw new Error('Product not found');
    // A supplier sample cannot be published until the owner confirms it is COLDVICE-branded.
    if (
      (status === 'In Stock' || status === 'Dropping Soon' || status === 'Low Stock') &&
      product.isSupplierSample &&
      !product.isColdviceBranded
    ) {
      throw new Error(
        'This is a supplier sample. Confirm it is a COLDVICE product before publishing.',
      );
    }
    return this.updateProduct(id, { status });
  }

  async setPublishAt(id: string, publishAt: string | null): Promise<Product> {
    return this.updateProduct(id, { publishAt });
  }

  async adjustStock(
    productId: string,
    size: string,
    delta: number,
    reason: string,
    by: string,
  ): Promise<{ product: Product; event: InventoryEvent }> {
    if (!Number.isInteger(delta) || delta === 0) {
      throw new Error('Stock adjustment must be a non-zero whole number');
    }
    const list = await this.products();
    const index = list.findIndex((p) => p.id === productId);
    if (index === -1) throw new Error('Product not found');
    const product = list[index];
    const sizeEntry = product.sizes.find((s) => s.size === size);
    if (!sizeEntry) throw new Error(`Size ${size} does not exist on this product`);
    const resultingStock = sizeEntry.stock + delta;
    if (resultingStock < 0) {
      throw new Error(
        `Cannot remove ${Math.abs(delta)} from size ${size}: only ${sizeEntry.stock} in stock. Stock can never go below zero.`,
      );
    }
    sizeEntry.stock = resultingStock;
    const settings = await readSettings();
    product.status = deriveStatusAfterStockChange(product, settings.lowStockThreshold);
    product.updatedAt = new Date().toISOString();
    list[index] = product;
    await writeJson('products', list);

    const event: InventoryEvent = {
      id: newId(),
      productId,
      productName: product.name,
      size,
      delta,
      resultingStock,
      reason,
      by,
      createdAt: new Date().toISOString(),
    };
    const events = await readJson<InventoryEvent[]>('inventory', []);
    events.push(event);
    await writeJson('inventory', events);
    return { product, event };
  }

  async listInventoryEvents(productId?: string): Promise<InventoryEvent[]> {
    const events = await readJson<InventoryEvent[]>('inventory', []);
    const filtered = productId ? events.filter((e) => e.productId === productId) : events;
    return filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async listOrders(): Promise<Order[]> {
    const orders = await readJson<Order[]>('orders', []);
    return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createOrder(input: CreateOrderInput): Promise<Order> {
    // Server-side validation: re-check stock for every line before creating the order.
    const products = await this.products();
    for (const item of input.items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) throw new Error(`Product not found: ${item.name}`);
      const sizeEntry = product.sizes.find((s) => s.size === item.size);
      if (!sizeEntry || sizeEntry.stock < item.qty) {
        throw new Error(
          `${item.name} (${item.size}) does not have ${item.qty} in stock. Order not created — no overselling.`,
        );
      }
      if (effectiveStatus(product, (await readSettings()).lowStockThreshold) === 'Out of Stock') {
        throw new Error(`${item.name} is out of stock.`);
      }
    }
    const settings = await readSettings();
    const subtotal = roundMoney(
      input.items.reduce((sum, i) => sum + i.price * i.qty, 0),
    );
    let discountAmount = 0;
    let discountCode: string | null = null;
    if (input.discountCode) {
      const validation = await this.validateDiscount(input.discountCode, input.customerEmail);
      if (!validation.valid) {
        throw new Error(`Discount code invalid: ${validation.reason ?? 'unknown reason'}`);
      }
      discountCode = input.discountCode.toUpperCase();
      discountAmount = roundMoney((subtotal * validation.percent) / 100);
      await this.markDiscountUsed(discountCode, input.customerEmail);
    }
    const orders = await this.listOrders();
    const order: Order = {
      id: newId(),
      number: nextOrderNumber(orders.map((o) => o.number)),
      items: input.items,
      subtotal,
      discountCode,
      discountAmount,
      total: roundMoney(subtotal - discountAmount),
      customerEmail: normalizeEmail(input.customerEmail),
      // Payment is NOT wired up yet (later step, with the owner's approval).
      // Orders are recorded as awaiting payment until checkout opens.
      status: settings.prelaunch ? 'pending' : 'awaiting-payment',
      createdAt: new Date().toISOString(),
    };
    // Reserve stock: decrement now so the same units cannot be sold twice.
    for (const item of input.items) {
      await this.adjustStock(item.productId, item.size, -item.qty, `Order ${order.number}`, 'checkout');
    }
    orders.push(order);
    await writeJson('orders', orders);
    return order;
  }

  async listSubscribers(): Promise<Subscriber[]> {
    const subs = await readJson<Subscriber[]>('subscribers', []);
    return subs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async addSubscriber(
    email: string,
    source: 'popup' | 'registry',
  ): Promise<{ subscriber: Subscriber; isNew: boolean }> {
    const clean = normalizeEmail(email);
    const subs = await this.listSubscribers();
    const existing = subs.find((s) => s.email === clean);
    if (existing) return { subscriber: existing, isNew: false };

    const settings = await readSettings();
    const code = generateDiscountCode();
    const now = new Date().toISOString();
    const subscriber: Subscriber = {
      id: newId(),
      email: clean,
      code,
      source,
      consentedAt: now,
      createdAt: now,
    };
    subs.push(subscriber);
    await writeJson('subscribers', subs);

    // The subscriber's code is a real discount code in the same store.
    const discounts = await readJson<DiscountCode[]>('discounts', []);
    discounts.push({
      id: newId(),
      code,
      percent: settings.promoDiscount,
      singleUse: true,
      usedBy: [],
      active: true,
      expiresAt: null,
      createdAt: now,
    });
    await writeJson('discounts', discounts);
    return { subscriber, isNew: true };
  }

  async listDiscounts(): Promise<DiscountCode[]> {
    const discounts = await readJson<DiscountCode[]>('discounts', []);
    return discounts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createDiscount(code: DiscountCode): Promise<DiscountCode> {
    const discounts = await this.listDiscounts();
    if (discounts.some((d) => d.code.toUpperCase() === code.code.toUpperCase())) {
      throw new Error('A discount code with that name already exists');
    }
    // Normalise: a code created without usedBy would crash validate/mark
    // (usedBy.includes on undefined). Default it here so the invariant
    // "usedBy is always an array" holds for every stored code.
    const normalised: DiscountCode = { ...code, usedBy: code.usedBy ?? [] };
    discounts.push(normalised);
    await writeJson('discounts', discounts);
    return normalised;
  }

  async validateDiscount(code: string, email: string): Promise<DiscountValidation> {
    const clean = code.trim().toUpperCase();
    const discounts = await readJson<DiscountCode[]>('discounts', []);
    const found = discounts.find((d) => d.code.toUpperCase() === clean);
    if (!found) return { valid: false, percent: 0, reason: 'Code not found' };
    if (!found.active) return { valid: false, percent: 0, reason: 'Code is disabled' };
    if (found.expiresAt && new Date(found.expiresAt).getTime() < Date.now()) {
      return { valid: false, percent: 0, reason: 'Code has expired' };
    }
    if (found.singleUse && (found.usedBy ?? []).includes(normalizeEmail(email))) {
      return { valid: false, percent: 0, reason: 'Code already used by this email' };
    }
    return { valid: true, percent: found.percent, reason: null };
  }

  async markDiscountUsed(code: string, email: string): Promise<void> {
    const discounts = await readJson<DiscountCode[]>('discounts', []);
    const found = discounts.find((d) => d.code.toUpperCase() === code.trim().toUpperCase());
    if (!found) return;
    found.usedBy = found.usedBy ?? [];
    if (!found.usedBy.includes(normalizeEmail(email))) {
      found.usedBy.push(normalizeEmail(email));
    }
    await writeJson('discounts', discounts);
  }

  async listSuppliers(): Promise<Supplier[]> {
    const suppliers = await readJson<Supplier[]>('suppliers', []);
    return suppliers.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createSupplierImport(input: SupplierImportInput): Promise<{
    supplier: Supplier;
    draftProduct: Product;
  }> {
    if (input.moq < 1) throw new Error('Minimum order quantity must be at least 1');
    if (input.purchasePrice < 0 || input.shippingCost < 0) {
      throw new Error('Prices cannot be negative');
    }
    const landedCost = roundMoney(input.purchasePrice + input.shippingCost / input.moq);
    const now = new Date().toISOString();
    const supplier: Supplier = {
      id: newId(),
      name: input.supplierName,
      url: input.url,
      productTitle: input.productTitle,
      purchasePrice: roundMoney(input.purchasePrice),
      currency: input.currency,
      moq: Math.floor(input.moq),
      shippingCost: roundMoney(input.shippingCost),
      landedCost,
      notes: input.notes,
      draftProductId: null,
      createdAt: now,
    };
    // Imports are ALWAYS saved as drafts, never auto-published, and never
    // claimed as COLDVICE-branded.
    const draftProduct = await this.createProduct({
      name: `${input.productTitle} (supplier sample)`,
      description: `Imported from ${input.supplierName}. Supplier sample — not COLDVICE-branded until confirmed by the owner. Source: ${input.url}`,
      price: 0,
      compareAt: null,
      category: 'Uncategorised',
      sizes: [
        { size: 'XS', stock: 0 },
        { size: 'S', stock: 0 },
        { size: 'M', stock: 0 },
        { size: 'L', stock: 0 },
        { size: 'XL', stock: 0 },
      ],
      images: [],
      status: 'Draft',
      supplierId: supplier.id,
      isSupplierSample: true,
      isColdviceBranded: false,
    });
    supplier.draftProductId = draftProduct.id;
    const suppliers = await this.listSuppliers();
    suppliers.push(supplier);
    await writeJson('suppliers', suppliers);
    return { supplier, draftProduct };
  }

  async getSettings(): Promise<StoreSettings> {
    return readSettings();
  }

  async updateSettings(patch: Partial<StoreSettings>): Promise<StoreSettings> {
    const current = await readSettings();
    const updated: StoreSettings = {
      ...current,
      ...patch,
      popup: { ...current.popup, ...(patch.popup ?? {}) },
    };
    await writeSettings(updated);
    return updated;
  }
}
