import type { Metadata } from 'next';
import Link from 'next/link';
import { getStore } from '@/lib/db';
import { isVisibleOnStorefront } from '@/lib/types';
import { SECTIONS, SECTION_BLURB, inSection, type Section } from '@/lib/sections';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Drop 1 — Dropping Soon — COLDVICE',
  description:
    'COLDVICE Drop 1, EST. 2026, United Kingdom. Hoodies, Denims, Pants, Rhinestone, Embroidery and Tees — dropping soon, join the registry to hear first.',
};

// Locked sections (Milan, 16 Dec 2026), separately:
// Hoodies / Denims / Pants / Rhinestone / Embroidery / Tees.
const TABS = ['All', ...SECTIONS] as const;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const active = (TABS as readonly string[]).includes(category ?? '')
    ? (category as (typeof TABS)[number])
    : 'All';
  const store = await getStore();
  const settings = await store.getSettings();
  const visible = (await store.listProducts()).filter((p) =>
    isVisibleOnStorefront(p, settings.lowStockThreshold),
  );
  const shown =
    active === 'All'
      ? visible
      : visible.filter((p) => inSection(p, active as Section));
  return (
    <main>
      <section>
        <div className="sec-head">
          <div>
            <div className="kicker">COLDVICE // FIRST DROP · UNITED KINGDOM</div>
            <h2 style={{ marginTop: 12 }}>{active === 'All' ? 'Drop 1' : active}</h2>
          </div>
          <p>
            {active === 'All'
              ? 'Drop 1 is dropping soon and checkout is paused until launch. Join the registry on the home page and you hear first.'
              : SECTION_BLURB[active as Section]}
          </p>
        </div>
        <nav className="cat-tabs" aria-label="Outfit sections">
          {TABS.map((t) => (
            <Link
              key={t}
              href={t === 'All' ? '/shop' : `/shop?category=${encodeURIComponent(t)}`}
              className={t === active ? 'on' : ''}
              aria-current={t === active ? 'page' : undefined}
            >
              {t.toUpperCase()} (
              {t === 'All'
                ? visible.length
                : visible.filter((p) => inSection(p, t as Section)).length}
              )
            </Link>
          ))}
        </nav>
        {shown.length === 0 ? (
          <div className="panel">
            <p>Nothing in this section yet — dropping soon.</p>
          </div>
        ) : (
          <div className="grid">
            {shown.map((product, i) => (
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
