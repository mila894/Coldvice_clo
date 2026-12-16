import type { ProductImage } from './types';

// Locked 6-slide carousel (Milan, 16 Dec 2026), everywhere:
// 1 front · 2 back · 3 core detail · 4 model front · 5 model side ·
// 6 model back — exact Milan model, face never changed, no balaclava.
// Coverage: Wing has the full real 6. Every other outfit has
// front/back/core-detail + Milan model-front (27 shots cover all 28
// products; Wave blue/black share one, shown in Blue only). Model
// side/back for the rest do not exist yet — omitted, never faked.

const MAP: [RegExp, string][] = [
  [/skeleton.*jacket/, 'skeleton-jacket'], [/wave.*blue/, 'wave-blue'], [/wave.*black/, 'wave-black'],
  [/wing/, 'wing-jacket'], [/spider-web/, 'spider-web-jeans'], [/floral/, 'floral-jeans'], [/swirl/, 'swirl-jeans'],
  [/skeleton.*jean/, 'skeleton-jeans'], [/spider.*jean/, 'spider-jeans'],
  [/skeleton.*tee|skeleton-white/, 'skeleton-white-tee'], [/spider.*tee/, 'spider-tee'],
  [/chrome-globe/, 'chrome-globe-tee'], [/robotic-god/, 'robotic-god-tee'], [/silent-void/, 'silent-void-tee'],
];

// Colourways: tees Black<->White, denim jackets Blue<->Black. Tapping a
// colour swaps the whole carousel to that colour's real photos. Jeans
// blue only, Wing black only (Milan's spec).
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

// Milan model-front per slug + the colour it actually shows. It only
// appears in that colour's gallery — never a wrong-colour model slide.
const MODEL_FRONT: [RegExp, string, string][] = [
  [/eye-cropped/, 'model-hoodies-eye-cropped', 'Black'],
  [/eternal-eye/, 'model-hoodies-eternal-eye', 'Black'],
  [/spider.*zip/, 'model-hoodies-spider-zip', 'Black'],
  [/thorn/, 'model-hoodies-thorn', 'Black'],
  [/tribal/, 'model-hoodies-tribal-zip', 'Black'],
  [/emotion-recoded/, 'model-hoodies-emotion-recoded', 'Black'],
  [/skeleton.*jacket/, 'model-skeleton-jacket', 'Blue'],
  [/wave/, 'model-wave', 'Blue'],
  [/wing/, 'model-wing', 'Black'],
  [/spider-web/, 'model-spider-web', 'Blue'],
  [/floral/, 'model-floral-jeans', 'Blue'],
  [/swirl/, 'model-swirl-jeans', 'Blue'],
  [/branch/, 'model-branch-jeans', 'Blue'],
  [/baggy/, 'model-baggy-denim', 'Blue'],
  [/skeleton.*jean/, 'model-skeleton-jeans', 'Blue'],
  [/spider.*jean/, 'model-spider-jeans', 'Blue'],
  [/skeleton.*tee|skeleton-white/, 'model-skeleton-white-tee', 'White'],
  [/spider.*tee/, 'model-spider-tee', 'Black'],
  [/chrome-globe/, 'model-chrome-globe', 'Black'],
  [/robotic/, 'model-robotic', 'Black'],
  [/silent/, 'model-silent', 'Black'],
  [/dual-serpents/, 'model-dual-serpents', 'Black'],
  [/beauty/, 'model-beauty', 'Black'],
  [/venom/, 'model-venom', 'White'],
  [/medusa/, 'model-medusa', 'White'],
  [/tidal/, 'model-tidal', 'Black'],
  [/last-garden/, 'model-last-garden', 'White'],
];

function modelFront(slug: string, colour: string): string | null {
  const hit = MODEL_FRONT.find(([re]) => re.test(slug));
  if (!hit || hit[2] !== colour) return null;
  return `/model/${hit[1]}`;
}

const LABELS = ['FRONT', 'BACK', 'CORE DETAIL', 'MODEL FRONT', 'MODEL SIDE', 'MODEL BACK'];

function slide(url: string, name: string, colour: string, i: number): ProductImage {
  return { url, alt: `${name} (${colour}) — ${LABELS[i].toLowerCase()}`, label: LABELS[i] };
}

function slides(prefix: string, slug: string, name: string, colour: string): ProductImage[] {
  if (prefix === 'wing-jacket') {
    return [1, 2, 3, 4, 5, 6].map((n) => slide(`/model/wing-0${n}`, name, colour, n - 1));
  }
  const images: ProductImage[] = [
    slide(`/fullframe/${prefix}-front`, name, colour, 0),
    slide(`/fullframe/${prefix}-back`, name, colour, 1),
    slide(`/fullframe/${prefix}-back#detail`, name, colour, 2),
  ];
  const model = modelFront(slug, colour);
  if (model) images.push(slide(model, name, colour, 3));
  return images;
}

export function fullframeImages(slug: string, name: string): ProductImage[] | null {
  const hit = MAP.find(([re]) => re.test(slug));
  if (!hit) return null;
  const ways = COLOURWAYS[hit[1]];
  const colour = Object.keys(ways)[0];
  return slides(ways[colour], slug, name, colour);
}

export function fullframeColourways(
  slug: string,
  name: string,
): { colours: string[]; galleries: Record<string, ProductImage[]> } | null {
  const hit = MAP.find(([re]) => re.test(slug));
  if (!hit) return null;
  const ways = COLOURWAYS[hit[1]];
  const colours = Object.keys(ways);
  const galleries: Record<string, ProductImage[]> = {};
  for (const colour of colours) galleries[colour] = slides(ways[colour], slug, name, colour);
  return { colours, galleries };
}

/** Single colour a product actually comes in, from its name/category. */
export function singleColour(name: string, category: string): string {
  const text = `${name} ${category}`.toLowerCase();
  if (text.includes('white')) return 'White';
  if (text.includes('jean') || text.includes('denim')) return 'Blue';
  return 'Black';
}

/**
 * Galleries for every product: full-frame colourways where they exist,
 * otherwise admin photos (front, back) + core-detail zoom + Milan
 * model-front, in locked order with missing slides omitted.
 */
export function galleriesForProduct(
  slug: string,
  name: string,
  category: string,
  adminImages: ProductImage[],
): { colours: string[]; galleries: Record<string, ProductImage[]> } {
  const colourways = fullframeColourways(slug, name);
  if (colourways) return colourways;
  const colour = singleColour(name, category);
  const images: ProductImage[] = [];
  if (adminImages[0]) images.push({ ...adminImages[0], label: LABELS[0] });
  if (adminImages[1]) {
    images.push({ ...adminImages[1], label: LABELS[1] });
    images.push({
      url: `${adminImages[1].url}#detail`,
      alt: `${name} (${colour}) — core detail`,
      label: LABELS[2],
    });
  }
  const model = modelFront(slug, colour);
  if (model) images.push(slide(model, name, colour, 3));
  for (const extra of adminImages.slice(2)) images.push(extra);
  return { colours: [colour], galleries: { [colour]: images } };
}
