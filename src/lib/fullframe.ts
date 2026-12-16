import type { ProductImage } from './types';
// Locked 6-slide carousel everywhere (Milan 16 Dec 2026):
// front / back / core detail / model front / side / back.
// Model slides STUDIO background only, exact Milan model, no balaclava.
// Every outfit + alternate colourway has all 6 (assets /sixslide).
const MAP: [RegExp, string, Record<string,string>][] = [
  [/eye-cropped/, 'hoodies-eye-cropped', { Black: 'hoodies-eye-cropped' }],
  [/eternal-eye/, 'hoodies-eternal-eye', { Black: 'hoodies-eternal-eye' }],
  [/spider.*zip/, 'hoodies-spider-zip', { Black: 'hoodies-spider-zip' }],
  [/thorn/, 'hoodies-thorn', { Black: 'hoodies-thorn' }],
  [/tribal/, 'hoodies-tribal-zip', { Black: 'hoodies-tribal-zip' }],
  [/emotion-recoded/, 'hoodies-emotion-recoded', { Black: 'hoodies-emotion-recoded' }],
  [/skeleton.*jacket/, 'skeleton-jacket', { Blue: 'skeleton-jacket', Black: 'skeleton-jacket-black' }],
  [/wave.*black/, 'wave-black', { Black: 'wave-black', Blue: 'wave' }],
  [/wave/, 'wave', { Blue: 'wave', Black: 'wave-black' }],
  [/wing/, 'wing', { Black: 'wing' }],
  [/spider-web/, 'spider-web', { Blue: 'spider-web' }],
  [/floral/, 'floral-jeans', { Blue: 'floral-jeans' }],
  [/swirl/, 'swirl-jeans', { Blue: 'swirl-jeans' }],
  [/branch/, 'branch-jeans', { Blue: 'branch-jeans' }],
  [/baggy/, 'baggy-denim', { Blue: 'baggy-denim' }],
  [/skeleton.*jean/, 'skeleton-jeans', { Blue: 'skeleton-jeans' }],
  [/spider.*jean/, 'spider-jeans', { Blue: 'spider-jeans' }],
  [/skeleton.*tee|skeleton-white/, 'skeleton-white-tee', { White: 'skeleton-white-tee', Black: 'skeleton-black-tee' }],
  [/spider.*tee/, 'spider-tee', { Black: 'spider-tee', White: 'spider-tee-white' }],
  [/chrome-globe/, 'chrome-globe', { Black: 'chrome-globe', White: 'chrome-globe-tee-white' }],
  [/robotic/, 'robotic', { Black: 'robotic', White: 'robotic-god-tee-white' }],
  [/silent/, 'silent', { Black: 'silent', White: 'silent-void-tee-white' }],
  [/dual-serpents/, 'dual-serpents', { Black: 'dual-serpents' }],
  [/beauty/, 'beauty', { Black: 'beauty' }],
  [/venom/, 'venom', { White: 'venom' }],
  [/medusa/, 'medusa', { White: 'medusa' }],
  [/tidal/, 'tidal', { Black: 'tidal' }],
  [/last-garden/, 'last-garden', { White: 'last-garden' }],
];
const LABELS = ['FRONT','BACK','CORE DETAIL','MODEL FRONT','MODEL SIDE','MODEL BACK'];
function slides(key: string, name: string, colour: string): ProductImage[] {
  return LABELS.map((label, i) => ({
    url: `/sixslide/${key}-0${i + 1}`,
    alt: `${name} (${colour}) — ${label.toLowerCase()}`,
    label,
  }));
}
export function fullframeImages(slug: string, name: string): ProductImage[] | null {
  const hit = MAP.find(([re]) => re.test(slug));
  if (!hit) return null;
  const colour = Object.keys(hit[2])[0];
  return slides(hit[2][colour], name, colour);
}
export function fullframeColourways(slug: string, name: string) {
  const hit = MAP.find(([re]) => re.test(slug));
  if (!hit) return null;
  const colours = Object.keys(hit[2]);
  const galleries: Record<string, ProductImage[]> = {};
  for (const c of colours) galleries[c] = slides(hit[2][c], name, c);
  return { colours, galleries };
}
export function singleColour(name: string, category: string): string {
  const t = `${name} ${category}`.toLowerCase();
  if (t.includes('white')) return 'White';
  if (t.includes('jean') || t.includes('denim')) return 'Blue';
  return 'Black';
}
export function galleriesForProduct(slug: string, name: string, category: string, adminImages: ProductImage[]) {
  const cw = fullframeColourways(slug, name);
  if (cw) return cw;
  const colour = singleColour(name, category);
  return { colours: [colour], galleries: { [colour]: adminImages } };
}
