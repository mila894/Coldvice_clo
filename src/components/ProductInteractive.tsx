'use client';

import { useState, type ReactNode } from 'react';
import ProductGallery from './ProductGallery';
import ProductOptions from './ProductOptions';
import type { ProductImage } from '@/lib/types';

interface Props {
  productName: string;
  colours: string[];
  sizes: string[];
  /** Gallery slides per colour; changing colour swaps the whole carousel. */
  galleries: Record<string, ProductImage[]>;
  children: ReactNode;
}

/** Holds the selected colour so the gallery and the options stay in sync:
 *  tapping White/Black/Blue swaps front/back/detail/tag/model slides. */
export default function ProductInteractive({ productName, colours, sizes, galleries, children }: Props) {
  const [colour, setColour] = useState(colours[0]);
  const images = galleries[colour] ?? galleries[colours[0]] ?? [];
  return (
    <div className="pdp">
      {/* key remounts the gallery on colour change: back to slide 1 (front) */}
      <ProductGallery key={colour} images={images} name={`${productName} (${colour})`} />
      <div className="pdp-info">
        {children}
        <ProductOptions
          productName={productName}
          colours={colours}
          sizes={sizes}
          colour={colour}
          onColourChange={setColour}
        />
        <p className="stockline">Dropping soon — checkout paused. Join the registry to be notified first.</p>
      </div>
    </div>
  );
}
