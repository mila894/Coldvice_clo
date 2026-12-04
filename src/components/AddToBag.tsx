'use client';

import { useState } from 'react';
import { addToCart } from '@/lib/cart';
import type { Product } from '@/lib/types';
import { totalStock } from '@/lib/types';

interface Props {
  product: Product;
  prelaunch: boolean;
}

/** Size selector + add-to-bag. In pre-launch mode the button opens the
 *  signup popup (notify me) instead of adding to the bag. */
export default function AddToBag({ product, prelaunch }: Props) {
  const [size, setSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const stock = totalStock(product);
  const outOfStock = stock <= 0;

  const handleClick = () => {
    if (prelaunch) {
      window.dispatchEvent(new Event('cv-open-popup'));
      return;
    }
    if (!size || outOfStock) return;
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      size,
      price: product.price,
      qty: 1,
      image: product.images[0]?.url ?? null,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  };

  return (
    <div>
      <div className="sizes" role="group" aria-label="Choose a size">
        {product.sizes.map((s) => (
          <button
            key={s.size}
            type="button"
            className={size === s.size ? 'on' : ''}
            disabled={s.stock <= 0}
            onClick={() => setSize(s.size)}
          >
            {s.size}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="add"
        disabled={outOfStock || (!prelaunch && !size)}
        onClick={handleClick}
      >
        {outOfStock
          ? 'OUT OF STOCK'
          : prelaunch
            ? 'NOTIFY ME AT LAUNCH'
            : added
              ? 'ADDED TO BAG ✓'
              : 'ADD TO BAG'}
      </button>
      {!prelaunch && !size && !outOfStock && (
        <p className="stockline">Select a size first.</p>
      )}
      {outOfStock && <p className="stockline">This piece is sold out.</p>}
    </div>
  );
}
