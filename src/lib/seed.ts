// COLDVICE — seed data for the one shared product database.
// Reconciled 17 Dec 2026 to the EXACT Netlify live catalogue: 28 Dropping
// Soon products (the original seven, the 15 Dec wave/jeans/tees, and the
// six 16 Dec hoodies) — plus the Rhinestone Eye Hoodie + Sweatpants held
// as Draft (unpublished, not counted in the 28, exactly as in the Netlify
// admin). The Divine Machine hoodie and the ten named sample tees are NOT
// in the Netlify 28 and are not seeded here.
// All Dropping Soon, prices hidden (price 0 placeholder — never displayed
// for Dropping Soon products). No origin is claimed unless the owner
// states it. EST. 2026.

import type { Product, StoreSettings } from './types';

export const SEED_PRODUCTS: Product[] = [
{
    id: "jacket-denim-skeleton",
    slug: "denim-skeleton-jacket",
    name: "COLDVICE Skeleton Denim Jacket",
    description: "Light-wash oversized denim jacket with large COLDVICE lettering on the back, a skeleton hand holding a smoking cigarette, and 'DISCIPLINE IN THE LIGHT / VICS IN THE DARK' text. Wavy embroidery across the sleeves and body, COLDVICE on the left chest. EST. 2026.",
    price: 0,
    compareAt: null,
    category: "Jackets",
    sizes: [
      { size: "XS", stock: 20 },
      { size: "S", stock: 20 },
      { size: "M", stock: 20 },
      { size: "L", stock: 20 },
      { size: "XL", stock: 20 },
    ],
    images: [
      { url: "/uploads/denim-jacket-front.jpg", alt: "COLDVICE Skeleton Denim Jacket \u2014 front" },
      { url: "/uploads/denim-jacket-back.jpg", alt: "COLDVICE Skeleton Denim Jacket \u2014 back with skeleton hand and DISCIPLINE IN THE LIGHT / VICS IN THE DARK text" },
    ],
    status: "Dropping Soon",
    publishAt: null,
    supplierId: null,
    isSupplierSample: false,
    isColdviceBranded: true,
    createdAt: "2026-12-05T13:20:00.000Z",
    updatedAt: "2026-12-05T13:20:00.000Z",
  },
  {
    id: "jeans-denim-skeleton",
    slug: "skeleton-denim-jeans",
    name: "COLDVICE Skeleton Denim Jeans",
    description: "Light-wash baggy denim jeans with skeleton embroidery. Premium heavyweight denim. Limited only \u2014 once made, no restock. EST. 2026.",
    price: 0,
    compareAt: null,
    category: "Bottoms",
    sizes: [
      { size: "S", stock: 20 },
      { size: "M", stock: 20 },
      { size: "L", stock: 20 },
      { size: "XL", stock: 20 },
    ],
    images: [],
    status: "Dropping Soon",
    publishAt: null,
    supplierId: null,
    isSupplierSample: false,
    isColdviceBranded: true,
    createdAt: "2026-12-05T13:21:30.000Z",
    updatedAt: "2026-12-05T13:21:30.000Z",
  },
{
    id: "tee-skeleton-white",
    slug: "skeleton-white-tee",
    name: "COLDVICE Skeleton White Tee",
    description: "White premium tee with intricate dark embroidery on the back \u2014 large COLDVICE lettering, a skeleton hand holding a smoking cigarette, and 'DISCIPLINE IN THE LIGHT / VICS IN THE DARK' text. EST. 2026.",
    price: 0,
    compareAt: null,
    category: "T-Shirts",
    sizes: [
      { size: "XS", stock: 25 },
      { size: "S", stock: 25 },
      { size: "M", stock: 25 },
      { size: "L", stock: 25 },
      { size: "XL", stock: 25 },
    ],
    images: [
      { url: "/uploads/white-skeleton-tee-back.jpg", alt: "COLDVICE Skeleton White Tee \u2014 back with skeleton hand and DISCIPLINE IN THE LIGHT / VICS IN THE DARK text" },
    ],
    status: "Dropping Soon",
    publishAt: null,
    supplierId: null,
    isSupplierSample: false,
    isColdviceBranded: true,
    createdAt: "2026-12-05T13:22:00.000Z",
    updatedAt: "2026-12-05T13:22:00.000Z",
  },
  {
    id: "tee-spider",
    slug: "spider-tee",
    name: "Spider Tee",
    description: "Premium black heavyweight tee with spider graphic. Oversized boxy cut. Limited only \u2014 once made, no restock. EST. 2026.",
    price: 0,
    compareAt: null,
    category: "T-Shirts",
    sizes: [
      { size: "S", stock: 20 },
      { size: "M", stock: 20 },
      { size: "L", stock: 20 },
      { size: "XL", stock: 20 },
    ],
    images: [],
    status: "Dropping Soon",
    publishAt: null,
    supplierId: null,
    isSupplierSample: false,
    isColdviceBranded: true,
    createdAt: "2026-12-05T13:22:30.000Z",
    updatedAt: "2026-12-05T13:22:30.000Z",
  },
{
    id: "jeans-denim-spider",
    slug: "denim-spider-jeans",
    name: "COLDVICE Spider Denim Jeans",
    description: "Light-wash baggy denim jeans with a large white spider embroidery on the left thigh, a COLDVICE waistband label, skeleton-hand embroidery on the right leg and a COLDVICE leather patch on the waistband. EST. 2026.",
    price: 0,
    compareAt: null,
    category: "Bottoms",
    sizes: [
      { size: "XS", stock: 20 },
      { size: "S", stock: 20 },
      { size: "M", stock: 20 },
      { size: "L", stock: 20 },
      { size: "XL", stock: 20 },
    ],
    images: [
      { url: "/uploads/denim-jeans-front.jpg", alt: "COLDVICE Spider Denim Jeans \u2014 front" },
      { url: "/uploads/denim-jeans-spider-flatlay.jpg", alt: "COLDVICE Spider Denim Jeans \u2014 flat lay showing the large white spider embroidery on the left thigh" },
      { url: "/uploads/denim-jeans-back.jpg", alt: "COLDVICE Spider Denim Jeans \u2014 back with skeleton-hand embroidery and COLDVICE leather patch" },
    ],
    status: "Dropping Soon",
    publishAt: null,
    supplierId: null,
    isSupplierSample: false,
    isColdviceBranded: true,
    createdAt: "2026-12-05T13:21:00.000Z",
    updatedAt: "2026-12-05T13:21:00.000Z",
  },
  {
    id: "tee-chrome-globe",
    slug: "chrome-globe-tee",
    name: "Chrome Globe Tee",
    description: "Premium black heavyweight tee with chrome globe graphic. Oversized boxy cut. Limited only \u2014 once made, no restock. EST. 2026.",
    price: 0,
    compareAt: null,
    category: "T-Shirts",
    sizes: [
      { size: "S", stock: 20 },
      { size: "M", stock: 20 },
      { size: "L", stock: 20 },
      { size: "XL", stock: 20 },
    ],
    images: [],
    status: "Dropping Soon",
    publishAt: null,
    supplierId: null,
    isSupplierSample: false,
    isColdviceBranded: true,
    createdAt: "2026-12-05T13:23:30.000Z",
    updatedAt: "2026-12-05T13:23:30.000Z",
  },
  {
    id: "jacket-wing-hooded",
    slug: "wing-hooded-jacket",
    name: "Wing Hooded Jacket",
    description: "Washed-black hooded denim jacket with a large wing graphic on the back. Premium heavyweight denim. Limited only \u2014 once made, no restock. EST. 2026.",
    price: 0,
    compareAt: null,
    category: "Jackets",
    sizes: [
      { size: "S", stock: 20 },
      { size: "M", stock: 20 },
      { size: "L", stock: 20 },
      { size: "XL", stock: 20 },
    ],
    images: [],
    status: "Dropping Soon",
    publishAt: null,
    supplierId: null,
    isSupplierSample: false,
    isColdviceBranded: true,
    createdAt: "2026-12-05T13:24:30.000Z",
    updatedAt: "2026-12-05T13:24:30.000Z",
  },
  {
      id: "jacket-wave-blue",
      slug: "wave-denim-jacket-blue",
      name: "Wave Denim Jacket Blue",
      description: "Blue oversized denim jacket with wave embroidery across the body and sleeves. Premium heavyweight denim. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "Jackets",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "jacket-wave-black",
      slug: "wave-denim-jacket-black",
      name: "Wave Denim Jacket Black",
      description: "Black oversized denim jacket with wave embroidery across the body and sleeves. Premium heavyweight denim. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "Jackets",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "jeans-spider-web",
      slug: "spider-web-jeans",
      name: "Spider Web Jeans",
      description: "Light-blue baggy denim jeans with spider-web embroidery. Premium heavyweight denim. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "Bottoms",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "jeans-floral",
      slug: "floral-embroidered-jeans",
      name: "Floral Embroidered Jeans",
      description: "Blue baggy denim jeans with floral embroidery. Premium heavyweight denim. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "Bottoms",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "jeans-swirl",
      slug: "swirl-embroidered-jeans",
      name: "Swirl Embroidered Jeans",
      description: "Blue baggy denim jeans with swirl embroidery. Premium heavyweight denim. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "Bottoms",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "jeans-branch",
      slug: "branch-jeans",
      name: "Branch Jeans",
      description: "Blue baggy denim jeans with branch embroidery. Premium heavyweight denim. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "Bottoms",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "jeans-baggy",
      slug: "baggy-denim",
      name: "Baggy Denim",
      description: "Baggy denim jeans, relaxed oversized fit. Premium heavyweight denim. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "Bottoms",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "tee-robotic-god",
      slug: "robotic-god-black-tee",
      name: "Robotic God Black Tee",
      description: "Premium black heavyweight tee with chrome robotic god graphic. Oversized boxy cut. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "T-Shirts",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "tee-silent-void",
      slug: "silent-void-black-tee",
      name: "Silent Void Black Tee",
      description: "Premium black heavyweight tee — silent front, loud back graphic. Oversized boxy cut. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "T-Shirts",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "tee-dual-serpents",
      slug: "dual-serpents-black-tee",
      name: "Dual Serpents Black Tee",
      description: "Premium black heavyweight tee with dual serpents graphic. Oversized boxy cut. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "T-Shirts",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "tee-beauty-destruction",
      slug: "beauty-destruction-black-tee",
      name: "Beauty Destruction Black Tee",
      description: "Premium black heavyweight tee with Beauty in Destruction graphic. Oversized boxy cut. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "T-Shirts",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "tee-venom-bloom",
      slug: "venom-bloom-white-tee",
      name: "Venom Bloom White Tee",
      description: "Premium white heavyweight tee with Venom Bloom graphic. Oversized boxy cut. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "T-Shirts",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "tee-medusa",
      slug: "medusa-white-tee",
      name: "Medusa White Tee",
      description: "Premium white heavyweight tee with Medusa graphic. Oversized boxy cut. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "T-Shirts",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "tee-tidal-ruin",
      slug: "tidal-ruin-black-tee",
      name: "Tidal Ruin Black Tee",
      description: "Premium black heavyweight tee with Tidal Ruin graphic. Oversized boxy cut. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "T-Shirts",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "tee-last-garden",
      slug: "last-garden-white-tee",
      name: "Last Garden White Tee",
      description: "Premium white heavyweight tee with Last Garden graphic. Oversized boxy cut. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "T-Shirts",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "hoodie-eye-cropped",
      slug: "eye-cropped-hoodie",
      name: "Eye Cropped Hoodie",
      description: "Black cropped hoodie with rhinestone eye detail that reads clearly as rhinestone. Premium heavyweight. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "Hoodies",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "hoodie-eternal-eye",
      slug: "eternal-eye-hoodie",
      name: "Eternal Eye Hoodie",
      description: "Black hoodie with rhinestone eternal eye detail that reads clearly as rhinestone. Premium heavyweight. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "Hoodies",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "hoodie-spider-zip",
      slug: "spider-zip-hoodie",
      name: "Spider Zip Hoodie",
      description: "Black zip-up hoodie with rhinestone spider detail that reads clearly as rhinestone. Premium heavyweight. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "Hoodies",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "hoodie-thorn",
      slug: "thorn-hoodie",
      name: "Thorn Hoodie",
      description: "Black hoodie with thorn embroidery. Premium heavyweight. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "Hoodies",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "hoodie-tribal-zip",
      slug: "tribal-zip-hoodie",
      name: "Tribal Zip Hoodie",
      description: "Black zip-up hoodie with tribal embroidery. Premium heavyweight. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "Hoodies",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
  {
      id: "hoodie-emotion-recoded",
      slug: "emotion-recoded-hoodie",
      name: "Emotion Recoded Hoodie",
      description: "Black hoodie with rhinestone Emotion Recoded detail that reads clearly as rhinestone. Premium heavyweight. Limited only — once made, no restock. EST. 2026.",
      price: 0,
      compareAt: null,
      category: "Hoodies",
      sizes: [
          {
              size: "S",
              stock: 20
          },
          {
              size: "M",
              stock: 20
          },
          {
              size: "L",
              stock: 20
          },
          {
              size: "XL",
              stock: 20
          }
      ],
      images: [],
      status: "Dropping Soon",
      publishAt: null,
      supplierId: null,
      isSupplierSample: false,
      isColdviceBranded: true,
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z"
  },
{
    id: "hoodie-rhinestone-eye",
    slug: "rhinestone-eye-hoodie",
    name: "Rhinestone Eye Hoodie",
    description: "Black oversized pullover hoodie covered in a scattered rhinestone crystal finish. Ornate jeweled eye emblem on the hood and a large jeweled eye with a crystal centre on the back. Premium heavyweight. The core item of the first drop. EST. 2026.",
    price: 0,
    compareAt: null,
    category: "Hoodies",
    sizes: [
      { size: "XS", stock: 20 },
      { size: "S", stock: 20 },
      { size: "M", stock: 20 },
      { size: "L", stock: 20 },
      { size: "XL", stock: 20 },
    ],
    images: [
      { url: "/uploads/rhinestone-eye-hoodie-front.jpg", alt: "Rhinestone Eye Hoodie \u2014 front with jeweled eye emblem on the hood" },
      { url: "/uploads/rhinestone-eye-hoodie-back.jpg", alt: "Rhinestone Eye Hoodie \u2014 back with large jeweled eye emblem" },
    ],
    status: "Draft",
    publishAt: null,
    supplierId: null,
    isSupplierSample: false,
    isColdviceBranded: true,
    createdAt: "2026-12-09T10:00:00.000Z",
    updatedAt: "2026-12-09T10:00:00.000Z",
  },
{
    id: "sweatpants-rhinestone-eye",
    slug: "rhinestone-eye-sweatpants",
    name: "Rhinestone Eye Sweatpants",
    description: "Black baggy sweatpants with a scattered rhinestone crystal finish and the jeweled eye emblem \u2014 large on the front thigh, smaller on the back pocket. Elastic waistband with drawstring and cuffed hems. Matches the Rhinestone Eye Hoodie. The core item of the first drop. EST. 2026.",
    price: 0,
    compareAt: null,
    category: "Bottoms",
    sizes: [
      { size: "XS", stock: 20 },
      { size: "S", stock: 20 },
      { size: "M", stock: 20 },
      { size: "L", stock: 20 },
      { size: "XL", stock: 20 },
    ],
    images: [
      { url: "/uploads/rhinestone-eye-sweatpants-front.jpg", alt: "Rhinestone Eye Sweatpants \u2014 front with jeweled eye emblem on the thigh" },
      { url: "/uploads/rhinestone-eye-sweatpants-back.jpg", alt: "Rhinestone Eye Sweatpants \u2014 back with jeweled eye emblem on the pocket" },
    ],
    status: "Draft",
    publishAt: null,
    supplierId: null,
    isSupplierSample: false,
    isColdviceBranded: true,
    createdAt: "2026-12-09T10:01:00.000Z",
    updatedAt: "2026-12-09T10:01:00.000Z",
  },
];
export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'COLDVICE',
  currency: 'GBP',
  freeShippingThreshold: 150,
  prelaunch: true,
  lowStockThreshold: 5,
  promoCode: 'COLD33',
  promoDiscount: 33,
  popup: {
    enabled: true,
    delaySeconds: 6,
    frequencyDays: 7,
  },
  instagramProfileUrl: 'https://instagram.com/coldvice_clo',
  instagramCampaignLinks: [],
};
