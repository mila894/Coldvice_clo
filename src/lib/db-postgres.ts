// COLDVICE — PostgresStore: Vercel Postgres implementation of the Store.
// Used when POSTGRES_URL is set (production on Vercel).
// Tables are created automatically on first use (ensureSchema); the same DDL
// lives in schema.sql for manual setup. Stock changes use real transactions
// with SELECT ... FOR UPDATE so two checkouts cannot oversell the same units.

import { createClient, sql } from '@vercel/postgres';
import { DEFAULT_SETTINGS, SEED_PRODUCTS } from './seed';
import type {
  DiscountCode,
  InventoryEvent,
  Order,
  OrderItem,
  Product,
  ProductInput,
  ProductStatus,
  SizeStock,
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

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: string;
  compare_at: string | null;
  category: string;
  sizes: SizeStock[];
  images: { url: string; alt: string }[];
  status: string;
  publish_at: Date | string | null;
  supplier_id: string | null;
  is_supplier_sample: boolean;
  is_coldvice_branded: boolean;
  created_at: Date | string;
  updated_at: Date | string;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    price: Number(row.price),
    compareAt: row.compare_at === null ? null : Number(row.compare_at),
    category: row.category,
    sizes: Array.isArray(row.sizes) ? row.sizes : [],
    images: Array.isArray(row.images) ? row.images : [],
    status: row.status as ProductStatus,
    publishAt: row.publish_at ? toIso(row.publish_at) : null,
    supplierId: row.supplier_id,
    isSupplierSample: row.is_supplier_sample,
    isColdviceBranded: row.is_coldvice_branded,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

let schemaEnsured: Promise<void> | null = null;

async function ensureSchema(): Promise<void> {
  if (!schemaEnsured) {
    schemaEnsured = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '', price NUMERIC(10,2) NOT NULL DEFAULT 0,
        compare_at NUMERIC(10,2), category TEXT NOT NULL DEFAULT 'Uncategorised',
        sizes JSONB NOT NULL DEFAULT '[]'::jsonb, images JSONB NOT NULL DEFAULT '[]'::jsonb,
        status TEXT NOT NULL DEFAULT 'Draft', publish_at TIMESTAMPTZ, supplier_id TEXT,
        is_supplier_sample BOOLEAN NOT NULL DEFAULT FALSE,
        is_coldvice_branded BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await sql`CREATE TABLE IF NOT EXISTS inventory_events (
        id TEXT PRIMARY KEY, product_id TEXT NOT NULL, product_name TEXT NOT NULL,
        size TEXT NOT NULL, delta INTEGER NOT NULL, resulting_stock INTEGER NOT NULL,
        reason TEXT NOT NULL DEFAULT '', "by" TEXT NOT NULL DEFAULT 'admin',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await sql`CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY, number TEXT UNIQUE NOT NULL, items JSONB NOT NULL DEFAULT '[]'::jsonb,
        subtotal NUMERIC(10,2) NOT NULL DEFAULT 0, discount_code TEXT,
        discount_amount NUMERIC(10,2) NOT NULL DEFAULT 0, total NUMERIC(10,2) NOT NULL DEFAULT 0,
        customer_email TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await sql`CREATE TABLE IF NOT EXISTS subscribers (
        id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, code TEXT NOT NULL, source TEXT NOT NULL,
        consented_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await sql`CREATE TABLE IF NOT EXISTS discounts (
        id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, percent INTEGER NOT NULL,
        single_use BOOLEAN NOT NULL DEFAULT TRUE, used_by JSONB NOT NULL DEFAULT '[]'::jsonb,
        active BOOLEAN NOT NULL DEFAULT TRUE, expires_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await sql`CREATE TABLE IF NOT EXISTS suppliers (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, url TEXT NOT NULL, product_title TEXT NOT NULL,
        purchase_price NUMERIC(10,2) NOT NULL DEFAULT 0, currency TEXT NOT NULL DEFAULT 'GBP',
        moq INTEGER NOT NULL DEFAULT 1, shipping_cost NUMERIC(10,2) NOT NULL DEFAULT 0,
        landed_cost NUMERIC(10,2) NOT NULL DEFAULT 0, notes TEXT NOT NULL DEFAULT '',
        draft_product_id TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await sql`CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY, value JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await sql`CREATE TABLE IF NOT EXISTS uploads (
        name TEXT PRIMARY KEY, mime TEXT NOT NULL, data TEXT NOT NULL,
        size INTEGER NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      // Seed the three real products on a fresh database.
      const { rows } = await sql`SELECT COUNT(*)::int AS count FROM products`;
      if (rows[0].count === 0) {
        for (const p of SEED_PRODUCTS) {
          await sql`INSERT INTO products
            (id, slug, name, description, price, compare_at, category, sizes, images, status,
             publish_at, supplier_id, is_supplier_sample, is_coldvice_branded, created_at, updated_at)
            VALUES (${p.id}, ${p.slug}, ${p.name}, ${p.description}, ${p.price}, ${p.compareAt},
             ${p.category}, ${JSON.stringify(p.sizes)}::jsonb, ${JSON.stringify(p.images)}::jsonb,
             ${p.status}, ${p.publishAt}, ${p.supplierId}, ${p.isSupplierSample}, ${p.isColdviceBranded},
             ${p.createdAt}, ${p.updatedAt})
            ON CONFLICT (id) DO NOTHING`;
        }
      }
    })();
  }
  return schemaEnsured;
}

function deriveStatusAfterStockChange(product: Product, lowStockThreshold: number): ProductStatus {
  if (product.status === 'Draft' || product.status === 'Archived' || product.status === 'Dropping Soon') {
    return product.status;
  }
  const stock = product.sizes.reduce((sum, s) => sum + Math.max(0, s.stock), 0);
  if (stock <= 0) return 'Out of Stock';
  if (stock <= lowStockThreshold) return 'Low Stock';
  return 'In Stock';
}

export class PostgresStore implements Store {
  private async ready(): Promise<void> {
    await ensureSchema();
  }

  async listProducts(): Promise<Product[]> {
    await this.ready();
    const { rows } = await sql<ProductRow>`SELECT * FROM products ORDER BY created_at ASC`;
    return rows.map(toProduct);
  }

  async getProduct(id: string): Promise<Product | null> {
    await this.ready();
    const { rows } = await sql<ProductRow>`SELECT * FROM products WHERE id = ${id} LIMIT 1`;
    return rows.length ? toProduct(rows[0]) : null;
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    await this.ready();
    const { rows } = await sql<ProductRow>`SELECT * FROM products WHERE slug = ${slug} LIMIT 1`;
    return rows.length ? toProduct(rows[0]) : null;
  }

  async createProduct(input: ProductInput): Promise<Product> {
    await this.ready();
    const now = new Date().toISOString();
    let slug = slugify(input.name) || 'product';
    const existing = await sql`SELECT slug FROM products WHERE slug = ${slug}`;
    if (existing.rows.length > 0) slug = `${slug}-${newId().slice(0, 6)}`;
    const product: Product = {
      id: newId(),
      slug,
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
    await sql`INSERT INTO products
      (id, slug, name, description, price, compare_at, category, sizes, images, status,
       publish_at, supplier_id, is_supplier_sample, is_coldvice_branded, created_at, updated_at)
      VALUES (${product.id}, ${product.slug}, ${product.name}, ${product.description},
       ${product.price}, ${product.compareAt}, ${product.category},
       ${JSON.stringify(product.sizes)}::jsonb, ${JSON.stringify(product.images)}::jsonb,
       ${product.status}, ${product.publishAt}, ${product.supplierId},
       ${product.isSupplierSample}, ${product.isColdviceBranded}, ${product.createdAt}, ${product.updatedAt})`;
    return product;
  }

  async updateProduct(id: string, patch: Partial<ProductInput>): Promise<Product> {
    await this.ready();
    const current = await this.getProduct(id);
    if (!current) throw new Error('Product not found');
    const updated: Product = {
      ...current,
      ...patch,
      price: patch.price !== undefined ? roundMoney(patch.price) : current.price,
      sizes: patch.sizes
        ? patch.sizes.map((s) => ({ size: s.size, stock: Math.max(0, Math.floor(s.stock)) }))
        : current.sizes,
      updatedAt: new Date().toISOString(),
    };
    await sql`UPDATE products SET
      name = ${updated.name}, description = ${updated.description}, price = ${updated.price},
      compare_at = ${updated.compareAt}, category = ${updated.category},
      sizes = ${JSON.stringify(updated.sizes)}::jsonb, images = ${JSON.stringify(updated.images)}::jsonb,
      status = ${updated.status}, publish_at = ${updated.publishAt}, supplier_id = ${updated.supplierId},
      is_supplier_sample = ${updated.isSupplierSample}, is_coldvice_branded = ${updated.isColdviceBranded},
      updated_at = ${updated.updatedAt} WHERE id = ${id}`;
    return updated;
  }

  async deleteProduct(id: string): Promise<void> {
    await this.ready();
    await sql`DELETE FROM products WHERE id = ${id}`;
  }

  async setProductStatus(id: string, status: ProductStatus): Promise<Product> {
    const product = await this.getProduct(id);
    if (!product) throw new Error('Product not found');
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
    await this.ready();
    if (!Number.isInteger(delta) || delta === 0) {
      throw new Error('Stock adjustment must be a non-zero whole number');
    }
    const client = createClient();
    await client.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query<ProductRow>(
        'SELECT * FROM products WHERE id = $1 FOR UPDATE',
        [productId],
      );
      if (rows.length === 0) throw new Error('Product not found');
      const product = toProduct(rows[0]);
      const sizeEntry = product.sizes.find((s) => s.size === size);
      if (!sizeEntry) throw new Error(`Size ${size} does not exist on this product`);
      const resultingStock = sizeEntry.stock + delta;
      if (resultingStock < 0) {
        throw new Error(
          `Cannot remove ${Math.abs(delta)} from size ${size}: only ${sizeEntry.stock} in stock. Stock can never go below zero.`,
        );
      }
      sizeEntry.stock = resultingStock;
      const settings = await this.getSettings();
      product.status = deriveStatusAfterStockChange(product, settings.lowStockThreshold);
      product.updatedAt = new Date().toISOString();
      await client.query(
        'UPDATE products SET sizes = $1::jsonb, status = $2, updated_at = $3 WHERE id = $4',
        [JSON.stringify(product.sizes), product.status, product.updatedAt, productId],
      );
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
      await client.query(
        'INSERT INTO inventory_events (id, product_id, product_name, size, delta, resulting_stock, reason, "by", created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
        [event.id, event.productId, event.productName, event.size, event.delta, event.resultingStock, event.reason, event.by, event.createdAt],
      );
      await client.query('COMMIT');
      return { product, event };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      await client.end();
    }
  }

  async listInventoryEvents(productId?: string): Promise<InventoryEvent[]> {
    await this.ready();
    const { rows } = productId
      ? await sql`SELECT * FROM inventory_events WHERE product_id = ${productId} ORDER BY created_at DESC`
      : await sql`SELECT * FROM inventory_events ORDER BY created_at DESC`;
    return rows.map((r) => ({
      id: r.id as string,
      productId: r.product_id as string,
      productName: r.product_name as string,
      size: r.size as string,
      delta: r.delta as number,
      resultingStock: r.resulting_stock as number,
      reason: r.reason as string,
      by: r.by as string,
      createdAt: toIso(r.created_at as Date | string),
    }));
  }

  async listOrders(): Promise<Order[]> {
    await this.ready();
    const { rows } = await sql`SELECT * FROM orders ORDER BY created_at DESC`;
    return rows.map((r) => ({
      id: r.id as string,
      number: r.number as string,
      items: (r.items ?? []) as OrderItem[],
      subtotal: Number(r.subtotal),
      discountCode: (r.discount_code as string | null) ?? null,
      discountAmount: Number(r.discount_amount),
      total: Number(r.total),
      customerEmail: r.customer_email as string,
      status: r.status as Order['status'],
      createdAt: toIso(r.created_at as Date | string),
    }));
  }

  async createOrder(input: CreateOrderInput): Promise<Order> {
    await this.ready();
    const client = createClient();
    await client.connect();
    try {
      await client.query('BEGIN');
      const settings = await this.getSettings();
      // Server-side stock validation inside the transaction — no overselling.
      for (const item of input.items) {
        const { rows } = await client.query<ProductRow>(
          'SELECT * FROM products WHERE id = $1 FOR UPDATE',
          [item.productId],
        );
        if (rows.length === 0) throw new Error(`Product not found: ${item.name}`);
        const product = toProduct(rows[0]);
        const sizeEntry = product.sizes.find((s) => s.size === item.size);
        if (!sizeEntry || sizeEntry.stock < item.qty) {
          throw new Error(
            `${item.name} (${item.size}) does not have ${item.qty} in stock. Order not created — no overselling.`,
          );
        }
        if (effectiveStatus(product, settings.lowStockThreshold) === 'Out of Stock') {
          throw new Error(`${item.name} is out of stock.`);
        }
      }
      const subtotal = roundMoney(input.items.reduce((sum, i) => sum + i.price * i.qty, 0));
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
      const { rows: orderRows } = await client.query<{ number: string }>(
        'SELECT number FROM orders ORDER BY created_at DESC LIMIT 50',
      );
      const order: Order = {
        id: newId(),
        number: nextOrderNumber(orderRows.map((r) => r.number)),
        items: input.items,
        subtotal,
        discountCode,
        discountAmount,
        total: roundMoney(subtotal - discountAmount),
        customerEmail: normalizeEmail(input.customerEmail),
        status: settings.prelaunch ? 'pending' : 'awaiting-payment',
        createdAt: new Date().toISOString(),
      };
      await client.query(
        'INSERT INTO orders (id, number, items, subtotal, discount_code, discount_amount, total, customer_email, status, created_at) VALUES ($1,$2,$3::jsonb,$4,$5,$6,$7,$8,$9,$10)',
        [order.id, order.number, JSON.stringify(order.items), order.subtotal, order.discountCode, order.discountAmount, order.total, order.customerEmail, order.status, order.createdAt],
      );
      // Reserve stock inside the same transaction.
      for (const item of input.items) {
        const { rows } = await client.query<ProductRow>(
          'SELECT * FROM products WHERE id = $1 FOR UPDATE',
          [item.productId],
        );
        const product = toProduct(rows[0]);
        const sizeEntry = product.sizes.find((s) => s.size === item.size);
        if (!sizeEntry) throw new Error(`Size ${item.size} not found on ${item.name}`);
        sizeEntry.stock -= item.qty;
        product.status = deriveStatusAfterStockChange(product, settings.lowStockThreshold);
        product.updatedAt = new Date().toISOString();
        await client.query(
          'UPDATE products SET sizes = $1::jsonb, status = $2, updated_at = $3 WHERE id = $4',
          [JSON.stringify(product.sizes), product.status, product.updatedAt, item.productId],
        );
        await client.query(
          'INSERT INTO inventory_events (id, product_id, product_name, size, delta, resulting_stock, reason, "by", created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
          [newId(), item.productId, product.name, item.size, -item.qty, sizeEntry.stock, `Order ${order.number}`, 'checkout', new Date().toISOString()],
        );
      }
      await client.query('COMMIT');
      return order;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      await client.end();
    }
  }

  async listSubscribers(): Promise<Subscriber[]> {
    await this.ready();
    const { rows } = await sql`SELECT * FROM subscribers ORDER BY created_at DESC`;
    return rows.map((r) => ({
      id: r.id as string,
      email: r.email as string,
      code: r.code as string,
      source: r.source as 'popup' | 'registry',
      consentedAt: toIso(r.consented_at as Date | string),
      createdAt: toIso(r.created_at as Date | string),
    }));
  }

  async addSubscriber(
    email: string,
    source: 'popup' | 'registry',
  ): Promise<{ subscriber: Subscriber; isNew: boolean }> {
    await this.ready();
    const clean = normalizeEmail(email);
    const { rows } = await sql`SELECT * FROM subscribers WHERE email = ${clean} LIMIT 1`;
    if (rows.length > 0) {
      const r = rows[0];
      return {
        subscriber: {
          id: r.id as string,
          email: r.email as string,
          code: r.code as string,
          source: r.source as 'popup' | 'registry',
          consentedAt: toIso(r.consented_at as Date | string),
          createdAt: toIso(r.created_at as Date | string),
        },
        isNew: false,
      };
    }
    const settings = await this.getSettings();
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
    await sql`INSERT INTO subscribers (id, email, code, source, consented_at, created_at)
      VALUES (${subscriber.id}, ${subscriber.email}, ${subscriber.code}, ${subscriber.source}, ${subscriber.consentedAt}, ${subscriber.createdAt})`;
    await sql`INSERT INTO discounts (id, code, percent, single_use, used_by, active, expires_at, created_at)
      VALUES (${newId()}, ${code}, ${settings.promoDiscount}, true, ${JSON.stringify([])}::jsonb, true, ${null}, ${now})`;
    return { subscriber, isNew: true };
  }

  async listDiscounts(): Promise<DiscountCode[]> {
    await this.ready();
    const { rows } = await sql`SELECT * FROM discounts ORDER BY created_at DESC`;
    return rows.map((r) => ({
      id: r.id as string,
      code: r.code as string,
      percent: r.percent as number,
      singleUse: r.single_use as boolean,
      usedBy: (r.used_by ?? []) as string[],
      active: r.active as boolean,
      expiresAt: r.expires_at ? toIso(r.expires_at as Date | string) : null,
      createdAt: toIso(r.created_at as Date | string),
    }));
  }

  async createDiscount(code: DiscountCode): Promise<DiscountCode> {
    await this.ready();
    await sql`INSERT INTO discounts (id, code, percent, single_use, used_by, active, expires_at, created_at)
      VALUES (${code.id}, ${code.code.toUpperCase()}, ${code.percent}, ${code.singleUse},
       ${JSON.stringify(code.usedBy)}::jsonb, ${code.active}, ${code.expiresAt}, ${code.createdAt})`;
    return { ...code, code: code.code.toUpperCase() };
  }

  async validateDiscount(code: string, email: string): Promise<DiscountValidation> {
    await this.ready();
    const clean = code.trim().toUpperCase();
    const { rows } = await sql`SELECT * FROM discounts WHERE code = ${clean} LIMIT 1`;
    if (rows.length === 0) return { valid: false, percent: 0, reason: 'Code not found' };
    const d = rows[0];
    if (!d.active) return { valid: false, percent: 0, reason: 'Code is disabled' };
    if (d.expires_at && new Date(d.expires_at as string).getTime() < Date.now()) {
      return { valid: false, percent: 0, reason: 'Code has expired' };
    }
    const usedBy = (d.used_by ?? []) as string[];
    if (d.single_use && usedBy.includes(normalizeEmail(email))) {
      return { valid: false, percent: 0, reason: 'Code already used by this email' };
    }
    return { valid: true, percent: d.percent as number, reason: null };
  }

  async markDiscountUsed(code: string, email: string): Promise<void> {
    await this.ready();
    const clean = code.trim().toUpperCase();
    const { rows } = await sql`SELECT used_by FROM discounts WHERE code = ${clean} LIMIT 1`;
    if (rows.length === 0) return;
    const usedBy = (rows[0].used_by ?? []) as string[];
    if (!usedBy.includes(normalizeEmail(email))) {
      usedBy.push(normalizeEmail(email));
      await sql`UPDATE discounts SET used_by = ${JSON.stringify(usedBy)}::jsonb WHERE code = ${clean}`;
    }
  }

  async listSuppliers(): Promise<Supplier[]> {
    await this.ready();
    const { rows } = await sql`SELECT * FROM suppliers ORDER BY created_at DESC`;
    return rows.map((r) => ({
      id: r.id as string,
      name: r.name as string,
      url: r.url as string,
      productTitle: r.product_title as string,
      purchasePrice: Number(r.purchase_price),
      currency: r.currency as string,
      moq: r.moq as number,
      shippingCost: Number(r.shipping_cost),
      landedCost: Number(r.landed_cost),
      notes: r.notes as string,
      draftProductId: (r.draft_product_id as string | null) ?? null,
      createdAt: toIso(r.created_at as Date | string),
    }));
  }

  async createSupplierImport(input: SupplierImportInput): Promise<{
    supplier: Supplier;
    draftProduct: Product;
  }> {
    await this.ready();
    if (input.moq < 1) throw new Error('Minimum order quantity must be at least 1');
    if (input.purchasePrice < 0 || input.shippingCost < 0) {
      throw new Error('Prices cannot be negative');
    }
    const landedCost = roundMoney(input.purchasePrice + input.shippingCost / input.moq);
    const now = new Date().toISOString();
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
      isSupplierSample: true,
      isColdviceBranded: false,
    });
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
      draftProductId: draftProduct.id,
      createdAt: now,
    };
    await sql`INSERT INTO suppliers
      (id, name, url, product_title, purchase_price, currency, moq, shipping_cost, landed_cost, notes, draft_product_id, created_at)
      VALUES (${supplier.id}, ${supplier.name}, ${supplier.url}, ${supplier.productTitle},
       ${supplier.purchasePrice}, ${supplier.currency}, ${supplier.moq}, ${supplier.shippingCost},
       ${supplier.landedCost}, ${supplier.notes}, ${supplier.draftProductId}, ${supplier.createdAt})`;
    await this.updateProduct(draftProduct.id, { supplierId: supplier.id });
    return { supplier, draftProduct: { ...draftProduct, supplierId: supplier.id } };
  }

  async getSettings(): Promise<StoreSettings> {
    await this.ready();
    const { rows } = await sql`SELECT value FROM settings WHERE key = 'store' LIMIT 1`;
    if (rows.length === 0) return DEFAULT_SETTINGS;
    const value = rows[0].value as StoreSettings;
    return { ...DEFAULT_SETTINGS, ...value, popup: { ...DEFAULT_SETTINGS.popup, ...(value.popup ?? {}) } };
  }

  async updateSettings(patch: Partial<StoreSettings>): Promise<StoreSettings> {
    const current = await this.getSettings();
    const updated: StoreSettings = {
      ...current,
      ...patch,
      popup: { ...current.popup, ...(patch.popup ?? {}) },
    };
    await sql`INSERT INTO settings (key, value, updated_at) VALUES ('store', ${JSON.stringify(updated)}::jsonb, NOW())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
    return updated;
  }
}
