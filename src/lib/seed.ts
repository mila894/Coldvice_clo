// COLDVICE — seed data for the one shared product database.
// The three real products from the existing live site, with the Portugal
// origin claim removed (no origin is claimed unless the owner states it).
// Seeded as "Dropping Soon" because the shop is pre-launch.

import type { Product, StoreSettings } from './types';

const NOW = new Date().toISOString();

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'seed-hoodie-cryo',
    slug: 'cryo-subzero-architectural-hoodie',
    name: 'Cryo-Subzero Architectural Hoodie',
    description:
      'District 09 Cryogenic Division. 520 GSM heavyweight French Terry with an architectural hood. The flagship COLDVICE silhouette.',
    price: 180,
    compareAt: null,
    category: 'Hoodies',
    sizes: [
      { size: 'XS', stock: 20 },
      { size: 'S', stock: 20 },
      { size: 'M', stock: 20 },
      { size: 'L', stock: 20 },
      { size: 'XL', stock: 20 },
    ],
    images: [],
    status: 'Dropping Soon',
    publishAt: null,
    supplierId: null,
    isSupplierSample: false,
    isColdviceBranded: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'seed-tee-essential',
    slug: 'essential-heavyweight-tee',
    name: 'COLDVICE Essential Heavyweight Tee',
    description:
      '280 GSM organic cotton. Oversized boxy cut with a drop shoulder. The everyday COLDVICE essential.',
    price: 65,
    compareAt: 80,
    category: 'T-Shirts',
    sizes: [
      { size: 'XS', stock: 25 },
      { size: 'S', stock: 25 },
      { size: 'M', stock: 25 },
      { size: 'L', stock: 25 },
      { size: 'XL', stock: 25 },
    ],
    images: [],
    status: 'Dropping Soon',
    publishAt: null,
    supplierId: null,
    isSupplierSample: false,
    isColdviceBranded: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'seed-tee-obsidian',
    slug: 'obsidian-graphic-archive-tee',
    name: 'Obsidian Graphic Archive Tee',
    description:
      '300 GSM dense knit with a high-density screenprint and a boxy drape. Archive graphic, bestseller.',
    price: 75,
    compareAt: 90,
    category: 'T-Shirts',
    sizes: [
      { size: 'S', stock: 25 },
      { size: 'M', stock: 25 },
      { size: 'L', stock: 25 },
      { size: 'XL', stock: 25 },
    ],
    images: [],
    status: 'Dropping Soon',
    publishAt: null,
    supplierId: null,
    isSupplierSample: false,
    isColdviceBranded: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'COLDVICE',
  currency: 'GBP',
  freeShippingThreshold: 150,
  prelaunch: true,
  lowStockThreshold: 5,
  promoCode: 'COLD20',
  promoDiscount: 20,
  popup: {
    enabled: true,
    delaySeconds: 6,
    frequencyDays: 7,
  },
  instagramProfileUrl: 'https://instagram.com/coldvice_clo',
  instagramCampaignLinks: [],
};
