// COLDVICE — small shared helpers. No secrets, no network calls here.

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** Unique, human-readable discount code, e.g. COLDVICE-7K4Q9X. */
export function generateDiscountCode(prefix = 'COLDVICE'): string {
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return `${prefix}-${suffix}`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim().toLowerCase());
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Round to 2 decimal places (pounds). */
export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Next order number in sequence, e.g. CV-1001, CV-1002. */
export function nextOrderNumber(existing: string[]): string {
  let max = 1000;
  for (const n of existing) {
    const m = /^CV-(\d+)$/.exec(n);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `CV-${max + 1}`;
}

/** Clamp a number into a range. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Current time in ms. Kept out of components so render stays pure. */
export function nowMs(): number {
  return Date.now();
}
