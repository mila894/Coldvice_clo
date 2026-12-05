// COLDVICE product page — /products/[slug]
// Real URL, structured data (JSON-LD), social previews. Reads live from the
// shared database; unpublished products 404.

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getStore } from '@/lib/db';
import { effectiveStatus, formatPrice, isVisibleOnStorefront, totalStock } from '@/lib/types';
import AddToBag from '@/components/AddToBag';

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
  const status = effectiveStatus(product, settings.lowStockThreshold);
  const stock = totalStock(product);
  const image = product.images[0];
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
      priceCurrency: 'GBP',
      price: product.price.toFixed(2),
      availability:
        status === 'Out of Stock'
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
    },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="pdp">
        <div className="pdp-img">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image.url} alt={image.alt || product.name} />
          ) : (
            <span className="ph">
              <span className="mark">
                COLD<span>VICE</span>
              </span>
              <small>PHOTO COMING SOON</small>
            </span>
          )}
        </div>
        <div>
          <Link className="backlink" href="/#vault">
            ← BACK TO THE VAULT
          </Link>
          <h1>{product.name.toUpperCase()}</h1>
          <div className="tagrow">
            <span className="tag">{product.category.toUpperCase()}</span>
            {status === 'Out of Stock' && <span className="badge oos">OUT OF STOCK</span>}
            {status === 'Low Stock' && <span className="badge low">LOW STOCK — {stock} LEFT</span>}
            {status === 'Dropping Soon' && <span className="badge soon">DROPPING SOON</span>}
          </div>
          <p className="desc">{product.description}</p>
          {status !== 'Dropping Soon' && product.price > 0 ? (
            <div className="price-big">
              {product.compareAt ? <s>{formatPrice(product.compareAt)}</s> : null}
              {formatPrice(product.price)}
            </div>
          ) : null}
          <p className="stockline">
            {status === 'Dropping Soon'
              ? 'Dropping soon — join the registry to be notified.'
              : `${stock} in stock across all sizes.`}
          </p>
          <div style={{ marginTop: 24 }}>
            <AddToBag product={product} prelaunch={settings.prelaunch} />
          </div>
          <p className="stockline" style={{ marginTop: 20 }}>
            Free UK express shipping over £{settings.freeShippingThreshold}. Share
            this piece:{' '}
            <a href={`https://wa.me/?text=${encodeURIComponent(`${product.name} — ${pageUrl}`)}`} target="_blank" rel="noopener">
              WhatsApp
            </a>{' '}
            ·{' '}
            <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`${product.name} — ${pageUrl}`)}`} target="_blank" rel="noopener">
              X
            </a>{' '}
            ·{' '}
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`} target="_blank" rel="noopener">
              Facebook
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
