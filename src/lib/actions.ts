// COLDVICE — server actions (admin mutations + login).
// Every admin action verifies the session server-side first. The route guard
// (proxy.ts) is only a first line of defence — never the only check.

'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getStore } from './db';
import {
  checkRateLimit,
  createAdminSession,
  destroyAdminSession,
  getAdminSession,
  verifyAdminCredentials,
} from './auth';
import type { ProductStatus, SizeStock } from './types';
import { PRODUCT_STATUSES } from './types';
import { newId } from './utils';

export interface ActionResult {
  ok: boolean;
  error?: string;
}

async function requireAdmin(): Promise<{ email: string }> {
  const session = await getAdminSession();
  if (!session) throw new Error('Not signed in as admin');
  return session;
}

async function clientIp(): Promise<string> {
  const h = await headers();
  return (
    h
      .get('x-forwarded-for')
      ?.split(',')[0]
      ?.trim() ?? 'unknown'
  );
}

function money(value: FormDataEntryValue | null, fallback = 0): number {
  const n = parseFloat(String(value ?? ''));
  return Number.isFinite(n) ? Math.max(0, n) : fallback;
}

function parseSizes(form: FormData): SizeStock[] {
  const sizes = ['XS', 'S', 'M', 'L', 'XL'];
  return sizes.map((size) => ({
    size,
    stock: Math.max(0, Math.floor(money(form.get(`stock_${size}`), 0))),
  }));
}

function parseImages(form: FormData): { url: string; alt: string }[] {
  const raw = String(form.get('images') ?? '');
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((url) => ({ url, alt: '' }));
}

function statusFrom(form: FormData): ProductStatus {
  const value = String(form.get('status') ?? 'Draft');
  return (PRODUCT_STATUSES as string[]).includes(value)
    ? (value as ProductStatus)
    : 'Draft';
}

/** datetime-local value → ISO string (or null). Guards invalid input. */
function toIsoOrNull(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function loginAction(
  _prev: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  const ip = await clientIp();
  const rate = checkRateLimit(`login:${ip}`, 10, 10 * 60 * 1000);
  if (!rate.allowed) {
    return {
      ok: false,
      error: `Too many attempts. Try again in ${rate.retryAfterSeconds}s.`,
    };
  }
  const email = String(form.get('email') ?? '');
  const password = String(form.get('password') ?? '');
  const valid = await verifyAdminCredentials(email, password);
  if (!valid) return { ok: false, error: 'Wrong email or password.' };
  await createAdminSession(email);
  redirect('/admin');
}

export async function logoutAction(): Promise<void> {
  await destroyAdminSession();
  redirect('/admin/login');
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

export async function createProductAction(
  _prev: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const store = await getStore();
    const name = String(form.get('name') ?? '').trim();
    if (!name) return { ok: false, error: 'Product name is required.' };
    await store.createProduct({
      name,
      description: String(form.get('description') ?? ''),
      price: money(form.get('price')),
      compareAt: form.get('compareAt') ? money(form.get('compareAt')) : null,
      category: String(form.get('category') ?? 'Uncategorised').trim() || 'Uncategorised',
      sizes: parseSizes(form),
      images: parseImages(form),
      status: statusFrom(form),
      publishAt: toIsoOrNull(String(form.get('publishAt') ?? '') || null),
      isColdviceBranded: form.get('isColdviceBranded') === 'on',
    });
    revalidatePath('/admin/products');
    revalidatePath('/');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Failed to create product' };
  }
}

export async function updateProductAction(
  _prev: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const store = await getStore();
    const id = String(form.get('id') ?? '');
    const name = String(form.get('name') ?? '').trim();
    if (!id || !name) return { ok: false, error: 'Product name is required.' };
    await store.updateProduct(id, {
      name,
      description: String(form.get('description') ?? ''),
      price: money(form.get('price')),
      compareAt: form.get('compareAt') ? money(form.get('compareAt')) : null,
      category: String(form.get('category') ?? 'Uncategorised').trim() || 'Uncategorised',
      sizes: parseSizes(form),
      images: parseImages(form),
      status: statusFrom(form),
      publishAt: toIsoOrNull(String(form.get('publishAt') ?? '') || null),
      isColdviceBranded: form.get('isColdviceBranded') === 'on',
    });
    revalidatePath('/admin/products');
    revalidatePath('/');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Failed to update product' };
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const store = await getStore();
    await store.deleteProduct(id);
    revalidatePath('/admin');
    revalidatePath('/admin/products');
    revalidatePath('/admin/inventory');
    revalidatePath('/admin/publishing');
    revalidatePath('/');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Failed to delete product' };
  }
}

export async function setStatusAction(
  id: string,
  status: ProductStatus,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const store = await getStore();
    await store.setProductStatus(id, status);
    revalidatePath('/admin');
    revalidatePath('/');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Failed to change status' };
  }
}

export async function setPublishAtAction(
  id: string,
  publishAt: string | null,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const store = await getStore();
    await store.setPublishAt(id, publishAt);
    revalidatePath('/admin/publishing');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Failed to schedule drop' };
  }
}

/** Schedule a drop from the publishing form (FormData version). */
export async function scheduleDropAction(
  _prev: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const store = await getStore();
    const id = String(form.get('productId') ?? '');
    if (!id) return { ok: false, error: 'Product is required.' };
    await store.setPublishAt(id, toIsoOrNull(String(form.get('publishAt') ?? '') || null));
    revalidatePath('/admin/publishing');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Failed to schedule drop' };
  }
}

// ---------------------------------------------------------------------------
// Inventory
// ---------------------------------------------------------------------------

export async function adjustStockAction(
  _prev: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    const session = await requireAdmin();
    const store = await getStore();
    const productId = String(form.get('productId') ?? '');
    const size = String(form.get('size') ?? '');
    const delta = parseInt(String(form.get('delta') ?? '0'), 10);
    const reason = String(form.get('reason') ?? 'Manual adjustment').trim() || 'Manual adjustment';
    if (!productId || !size || !Number.isInteger(delta) || delta === 0) {
      return { ok: false, error: 'Enter a non-zero whole number for the adjustment.' };
    }
    await store.adjustStock(productId, size, delta, reason, session.email);
    revalidatePath('/admin/inventory');
    revalidatePath('/admin');
    revalidatePath('/');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Failed to adjust stock' };
  }
}

// ---------------------------------------------------------------------------
// Discount codes
// ---------------------------------------------------------------------------

export async function createDiscountAction(
  _prev: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const store = await getStore();
    const code = String(form.get('code') ?? '').trim().toUpperCase();
    const percent = Math.min(90, Math.max(1, parseInt(String(form.get('percent') ?? '20'), 10) || 20));
    if (!code) return { ok: false, error: 'Code is required.' };
    await store.createDiscount({
      id: newId(),
      code,
      percent,
      singleUse: form.get('singleUse') !== 'off',
      usedBy: [],
      active: true,
      expiresAt: String(form.get('expiresAt') ?? '') || null,
      createdAt: new Date().toISOString(),
    });
    revalidatePath('/admin/marketing');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Failed to create discount code' };
  }
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export async function updateSettingsAction(
  _prev: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const store = await getStore();
    const campaignLabel = String(form.get('campaignLabel') ?? '').trim();
    const campaignUrl = String(form.get('campaignUrl') ?? '').trim();
    const settings = await store.getSettings();
    const links = [...settings.instagramCampaignLinks];
    if (campaignLabel && campaignUrl) {
      links.push({ id: newId(), label: campaignLabel, url: campaignUrl });
    }
    await store.updateSettings({
      freeShippingThreshold: money(form.get('freeShippingThreshold'), settings.freeShippingThreshold),
      prelaunch: form.get('prelaunch') === 'on',
      lowStockThreshold: Math.max(0, parseInt(String(form.get('lowStockThreshold') ?? '5'), 10) || 5),
      promoCode: String(form.get('promoCode') ?? settings.promoCode).toUpperCase(),
      promoDiscount: Math.min(90, Math.max(0, parseInt(String(form.get('promoDiscount') ?? '20'), 10) || 0)),
      popup: {
        enabled: form.get('popupEnabled') === 'on',
        delaySeconds: Math.max(0, parseInt(String(form.get('popupDelay') ?? '6'), 10) || 6),
        frequencyDays: Math.max(1, parseInt(String(form.get('popupFrequency') ?? '7'), 10) || 7),
      },
      instagramProfileUrl: String(form.get('instagramProfileUrl') ?? settings.instagramProfileUrl),
      instagramCampaignLinks: links,
    });
    revalidatePath('/admin/settings');
    revalidatePath('/');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Failed to save settings' };
  }
}

// ---------------------------------------------------------------------------
// Alibaba import (manual — no official free Alibaba product API exists).
// Best-effort public page title fetch; manual entry is the real fallback.
// Imports are ALWAYS drafts, never auto-published, never claimed branded.
// ---------------------------------------------------------------------------

export async function importSupplierAction(
  _prev: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const store = await getStore();
    const url = String(form.get('url') ?? '').trim();
    const supplierName = String(form.get('supplierName') ?? '').trim();
    let productTitle = String(form.get('productTitle') ?? '').trim();
    if (!url || !supplierName) {
      return { ok: false, error: 'Alibaba product URL and supplier name are required.' };
    }
    // Best-effort: read the public page title (no login, no bypass).
    // Alibaba usually blocks this — failure is fine, manual entry wins.
    if (!productTitle) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 6000);
        const res = await fetch(url, {
          signal: controller.signal,
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; COLDVICE-import/1.0)' },
        });
        clearTimeout(timeout);
        if (res.ok) {
          const html = await res.text();
          const title =
            /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i.exec(html)?.[1] ??
            /<title>([^<]+)<\/title>/i.exec(html)?.[1];
          if (title) productTitle = title.trim().slice(0, 120);
        }
      } catch {
        // Blocked or unreachable — manual title is required then.
      }
    }
    if (!productTitle) {
      return {
        ok: false,
        error: 'Could not read the product title from that page — type the product name in manually.',
      };
    }
    await store.createSupplierImport({
      url,
      supplierName,
      productTitle,
      purchasePrice: money(form.get('purchasePrice')),
      currency: String(form.get('currency') ?? 'GBP').toUpperCase(),
      moq: Math.max(1, parseInt(String(form.get('moq') ?? '1'), 10) || 1),
      shippingCost: money(form.get('shippingCost')),
      notes: String(form.get('notes') ?? ''),
    });
    revalidatePath('/admin/suppliers');
    revalidatePath('/admin/products');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Import failed' };
  }
}

// ---------------------------------------------------------------------------
// Image management — delete an uploaded image (admin only).
// Only files inside /public/uploads can be deleted (no path traversal).
// ---------------------------------------------------------------------------

export async function deleteUploadAction(filename: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!/^[A-Za-z0-9._-]+$/.test(filename) || filename.includes('..')) {
      return { ok: false, error: 'Invalid file name.' };
    }
    const { promises: fs } = await import('fs');
    const { default: path } = await import('path');
    const file = path.join(process.cwd(), 'public', 'uploads', filename);
    await fs.unlink(file);
    revalidatePath('/admin/settings');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Delete failed' };
  }
}
