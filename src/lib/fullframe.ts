import type { ProductImage } from './types';

// Base asset key per product (default colourway), matched by slug.
const MAP: [RegExp, string][] = [
  [/skeleton.*jacket/, 'skeleton-jacket'], [/wave.*blue/, 'wave-blue'], [/wave.*black/, 'wave-black'],
  [/wing/, 'wing-jacket'], [/spider-web/, 'spider-web-jeans'], [/floral/, 'floral-jeans'], [/swirl/, 'swirl-jeans'],
  [/skeleton.*jean/, 'skeleton-jeans'], [/spider.*jean/, 'spider-jeans'],
  [/skeleton.*tee|skeleton-white/, 'skeleton-white-tee'], [/spider.*tee/, 'spider-tee'],
  [/chrome-globe/, 'chrome-globe-tee'], [/robotic-god/, 'robotic-god-tee'], [/silent-void/, 'silent-void-tee'],
];

// Colourway asset keys per base key: colour -> asset prefix.
// Tees swap Black <-> White, denim jackets swap Blue <-> Black.
// Jeans are blue only and the Wing jacket black only (Milan's spec),
// so they expose a single colour and never show a wrong-colour gallery.
const COLOURWAYS: Record<string, Record<string, string>> = {
  'skeleton-jacket': { Blue: 'skeleton-jacket', Black: 'skeleton-jacket-black' },
  'wave-blue': { Blue: 'wave-blue', Black: 'wave-black' },
  'wave-black': { Black: 'wave-black', Blue: 'wave-blue' },
  'wing-jacket': { Black: 'wing-jacket' },
  'spider-web-jeans': { Blue: 'spider-web-jeans' },
  'floral-jeans': { Blue: 'floral-jeans' },
  'swirl-jeans': { Blue: 'swirl-jeans' },
  'skeleton-jeans': { Blue: 'skeleton-jeans' },
  'spider-jeans': { Blue: 'spider-jeans' },
  'skeleton-white-tee': { White: 'skeleton-white-tee', Black: 'skeleton-black-tee' },
  'spider-tee': { Black: 'spider-tee', White: 'spider-tee-white' },
  'chrome-globe-tee': { Black: 'chrome-globe-tee', White: 'chrome-globe-tee-white' },
  'robotic-god-tee': { Black: 'robotic-god-tee', White: 'robotic-god-tee-white' },
  'silent-void-tee': { Black: 'silent-void-tee', White: 'silent-void-tee-white' },
};

// Optional 5th "model" slide (R-style) where one exists for that colourway.
const MODEL: Record<string, string> = {
  'wave-blue': 'wave-blue-model',
  'wave-black': 'wave-black-model',
  'wing-jacket': 'wing-jacket-model',
  'spider-web-jeans': 'spider-web-jeans-model',
  'robotic-god-tee': 'robotic-god-tee-model',
  'robotic-god-tee-white': 'robotic-god-tee-white-model',
  'silent-void-tee': 'silent-void-tee-model',
  'silent-void-tee-white': 'silent-void-tee-white-model',
};

function slides(prefix: string, name: string, colour: string): ProductImage[] {
  const label = `${name} (${colour})`;
  const images: ProductImage[] = [
    { url: `/fullframe/${prefix}-front`, alt: `${label} front` },
    { url: `/fullframe/${prefix}-back`, alt: `${label} back` },
    { url: `/fullframe/${prefix}-back#detail`, alt: `${label} detail` },
    { url: `/fullframe/${prefix}-front#tag`, alt: `${label} neck tag` },
  ];
  if (MODEL[prefix]) images.push({ url: `/fullframe/${MODEL[prefix]}`, alt: `${label} worn` });
  return images;
}

export function fullframeImages(slug: string, name: string): ProductImage[] | null {
  const hit = MAP.find(([re]) => re.test(slug));
  if (!hit) return null;
  const ways = COLOURWAYS[hit[1]];
  const colour = Object.keys(ways)[0];
  return slides(ways[colour], name, colour);
}

/** Colour options (default first) plus a gallery per colour, or null. */
export function fullframeColourways(
  slug: string,
  name: string,
): { colours: string[]; galleries: Record<string, ProductImage[]> } | null {
  const hit = MAP.find(([re]) => re.test(slug));
  if (!hit) return null;
  const ways = COLOURWAYS[hit[1]];
  const colours = Object.keys(ways);
  const galleries: Record<string, ProductImage[]> = {};
  for (const colour of colours) galleries[colour] = slides(ways[colour], name, colour);
  return { colours, galleries };
}
