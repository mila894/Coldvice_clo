'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { cartCount } from '@/lib/cart';

/** Header bag count — reads the local cart, updates live. */
export default function CartCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const update = () => setCount(cartCount());
    update();
    window.addEventListener('cv-cart-updated', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('cv-cart-updated', update);
      window.removeEventListener('storage', update);
    };
  }, []);

  return (
    <Link className="bag" href="/checkout">
      BAG ( {count} )
    </Link>
  );
}
