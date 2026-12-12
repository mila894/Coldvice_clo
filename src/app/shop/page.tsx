import type { Metadata } from 'next';
import { getStore } from '@/lib/db';
import { isVisibleOnStorefront } from '@/lib/types';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shop — COLDVICE | Stay Cold. Stand Apart.',
  description:
    'The COLDVICE first drop. Premium UK contemporary streetwear, EST. 2026. Dropping soon — join the registry to hear first.',
};

export default async function ShopPage() {
  const store = await getStore();
  const settings = await store.getSettings();
  const all = await store.listProducts();
  const visible = all.filter((p) =>
    isVisibleOnStorefront(p, settings.lowStockThreshold),
  );

  return (
    <main>
      <section>
        <div className="sec-head">
          <div>
            <div className="kicker">COLDVICE // FIRST DROP</div>
            <h2 style={{ marginTop: 12 }}>Shop</h2>
          </div>
          <p>
            {settings.prelaunch
              ? 'Drop 1 is dropping soon and checkout is paused until launch. Join the registry on the home page and you hear first.'
              : 'The current COLDVICE release.'}
          </p>
        </div>
        {visible.length === 0 ? (
          <div className="panel">
            <p style={{ color: 'var(--mut)', lineHeight: 1.7 }}>
              Nothing is published yet — the first drop is in preparation.
            </p>
          </div>
        ) : (
          <div className="grid">
            {visible.map((product, i) => (
              <ProductCard
                key={product.id}
                product={product}
                lowStockThreshold={settings.lowStockThreshold}
                prelaunch={settings.prelaunch}
                eager={i < 3}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
