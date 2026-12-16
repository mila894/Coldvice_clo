// COLDVICE product page — /products/[slug]
// Real URL, structured data (JSON-LD), social previews. Reads live from the
// shared database; unpublished products 404.

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getStore } from '@/lib/db';
import { isVisibleOnStorefront } from '@/lib/types';
import ProductInteractive from '@/components/ProductInteractive';
import { galleriesForProduct } from '@/lib/fullframe';
import { sectionsFor } from '@/lib/sections';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const store = await getStore();
  const product = await store.getProductBySlug(slug);
  if (!product) return { title: 'Product not found — COLDVICE' };
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://coldvice.vercel.app';
  return {
    title: `${product.name} — COLDVICE`,
    description: product.description,
    openGraph: {
      title: `${product.name} — COLDVICE`,
      description: product.description,
      type: 'website',
      url: `${base}/products/${product.slug}`,
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const store = await getStore();
  const settings = await store.getSettings();
  const product = await store.getProductBySlug(slug);
  if (!product || !isVisibleOnStorefront(product, settings.lowStockThreshold)) {
    notFound();
  }
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://coldvice.vercel.app';
  const pageUrl = `${base}/products/${product.slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    category: product.category,
    brand: { '@type': 'Brand', name: 'COLDVICE' },
    offers: {
      '@type': 'Offer',
      url: pageUrl,
      availability: 'https://schema.org/PreOrder',
    },
  };

  // Locked carousel front/back/core detail/model front/side/back.
  // Tees Black/White and denim jackets Blue/Black swap the whole
  // carousel to that colour's real photos.
  const { colours, galleries } = galleriesForProduct(
    product.slug, product.name, product.category, product.images,
  );
  const section = sectionsFor(product)[0] ?? product.category;
  const sizes = product.sizes.length ? product.sizes.map((x) => x.size) : ['XS', 'S', 'M', 'L', 'XL'];
  return (
    <main className="pdp-wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span>/</span><Link href="/shop">Drop 1</Link><span>/</span><Link href={`/shop?category=${encodeURIComponent(section)}`}>{section}</Link><span>/</span><span aria-current="page">{product.name}</span>
      </nav>
      <ProductInteractive productName={product.name} colours={colours} sizes={sizes} galleries={galleries}>
        <div className="kicker">COLDVICE — EST. 2026 · UNITED KINGDOM</div>
        <h1>{product.name.toUpperCase()}</h1>
        <div className="tagrow"><span className="tag">{product.category.toUpperCase()}</span><span className="badge soon">DROPPING SOON</span></div>
        <p className="desc">{product.description}</p>
        <p className="pdp-status">DROPPING SOON</p>
      </ProductInteractive>
    </main>
  );
}
