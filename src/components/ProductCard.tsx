import Link from 'next/link';
import type { Product } from '@/lib/types';
import { effectiveStatus, formatPrice, totalStock } from '@/lib/types';
import { fullframeImages } from '@/lib/fullframe';

interface Props {
  product: Product;
  lowStockThreshold: number;
  prelaunch: boolean;
  /** Load this card's image eagerly (above-the-fold cards only). */
  eager?: boolean;
}

/** Storefront product card. Shows the first admin-uploaded image, or a
 *  branded placeholder — never a stock photo. */
export default function ProductCard({ product, lowStockThreshold, prelaunch, eager = false }: Props) {
  const status = effectiveStatus(product, lowStockThreshold);
  const stock = totalStock(product);
  const ff = fullframeImages(product.slug, product.name);
  const image = ff?.[0] ?? product.images[0];
  const hoverImage = ff?.[1] ?? product.images[1];
  const badge =
    status === 'Out of Stock' ? (
      <span className="badge oos">OUT OF STOCK</span>
    ) : status === 'Low Stock' ? (
      <span className="badge low">LOW STOCK — {stock} LEFT</span>
    ) : status === 'Dropping Soon' ? (
      <span className="badge soon">DROPPING SOON</span>
    ) : null;

  return (
    <article className="card">
      <Link href={`/products/${product.slug}`} className="imgwrap" aria-label={product.name}>
        {image ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.url}
              alt={image.alt || product.name}
              loading={eager ? 'eager' : 'lazy'}
              fetchPriority={eager ? 'high' : 'auto'}
              decoding="async"
            />
            {hoverImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="hover-img"
                src={hoverImage.url}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
              />
            ) : null}
          </>
        ) : (
          <span className="ph">
            <span className="mark">
              COLD<span>VICE</span>
            </span>
            <small>PHOTO COMING SOON</small>
          </span>
        )}
      </Link>
      <div className="body">
        <div className="tagrow">
          <span className="tag">{product.category.toUpperCase()}</span>
          {badge}
        </div>
        <h3>
          <Link href={`/products/${product.slug}`}>{product.name.toUpperCase()}</Link>
        </h3>
        <p className="spec">{product.description}</p>
        {status !== 'Dropping Soon' && product.price > 0 ? (
          <div className="price">
            {product.compareAt ? <s>{formatPrice(product.compareAt)}</s> : null}
            {formatPrice(product.price)}
          </div>
        ) : null}
        <Link
          className="add"
          href={`/products/${product.slug}`}
          style={{ textAlign: 'center' }}
        >
          {status === 'Out of Stock'
            ? 'VIEW — SOLD OUT'
            : prelaunch || status === 'Dropping Soon'
              ? 'NOTIFY ME AT LAUNCH'
              : 'VIEW PRODUCT'}
        </Link>
      </div>
    </article>
  );
}
