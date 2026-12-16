// COLDVICE locked storefront sections (Milan, 16 Dec 2026):
// Hoodies / Denims / Pants / Rhinestone / Embroidery / Tees — separately.
// A product can sit in more than one section (a rhinestone hoodie is in
// Hoodies + Rhinestone; an embroidered denim jacket is in Denims +
// Embroidery). Membership is derived from the live catalogue fields so
// admin-published products land in their sections with no redeploy.

import type { Product } from './types';

export const SECTIONS = [
  'Hoodies',
  'Denims',
  'Pants',
  'Rhinestone',
  'Embroidery',
  'Tees',
] as const;

export type Section = (typeof SECTIONS)[number];

export const SECTION_BLURB: Record<Section, string> = {
  Hoodies: 'Heavyweight hoodies with rhinestone detail. Dropping soon.',
  Denims: 'Premium denim jackets, black and blue. Dropping soon.',
  Pants: 'Baggy denim pants. Dropping soon.',
  Rhinestone: 'Rhinestone detail that reads as rhinestone. Dropping soon.',
  Embroidery: 'Embroidered denim and tees. Dropping soon.',
  Tees: 'Premium heavyweight tees, black and white. Dropping soon.',
};

export function sectionsFor(
  product: Pick<Product, 'slug' | 'name' | 'category' | 'description'>,
): Section[] {
  const slug = product.slug.toLowerCase();
  const text = `${product.category} ${product.name}`.toLowerCase();
  const desc = product.description.toLowerCase();
  const out: Section[] = [];

  const isHoodie = text.includes('hoodie');
  const isTee = text.includes('t-shirt') || /\btee\b/.test(text);
  const isPants =
    text.includes('jean') || text.includes('pant') || text.includes('bottom');
  // Denims = denim jackets plus the Wing hooded jacket (washed-denim jacket;
  // it must live in a section, and Denims is its home).
  const isDenimJacket =
    text.includes('denim jacket') || slug.includes('wing');

  if (isHoodie) out.push('Hoodies');
  if (isDenimJacket && !isPants) out.push('Denims');
  if (isPants) out.push('Pants');
  // The six new hoodies carry rhinestone detail (Milan, 15–16 Dec 2026).
  // This is separate from the removed rhinestone eye set, which stays
  // unpublished and never appears here.
  if (isHoodie || desc.includes('rhinestone')) out.push('Rhinestone');
  if (desc.includes('embroid')) out.push('Embroidery');
  if (isTee) out.push('Tees');

  return out;
}

export function inSection(
  product: Pick<Product, 'slug' | 'name' | 'category' | 'description'>,
  section: Section,
): boolean {
  return sectionsFor(product).includes(section);
}
