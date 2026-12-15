import type { Metadata } from 'next';
import Link from 'next/link';
import { getStore } from '@/lib/db';
import { isVisibleOnStorefront } from '@/lib/types';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Drop 1 — Dropping Soon — COLDVICE',
  description: 'COLDVICE Drop 1, EST. 2026, United Kingdom. Dropping soon — join the registry to hear first.',
};
const TABS = ['All', 'T-Shirts', 'Denim Jackets', 'Jeans', 'Jackets'] as const;
function bucket(category: string, name: string) {
  const c = `${category} ${name}`.toLowerCase();
  if (c.includes('t-shirt') || c.includes(' tee')) return 'T-Shirts';
  if (c.includes('denim jacket')) return 'Denim Jackets';
  if (c.includes('jean') || c.includes('bottom')) return 'Jeans';
  if (c.includes('jacket') || c.includes('hooded')) return 'Jackets';
  return category;
}
export default async function ShopPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const active = TABS.includes(category as typeof TABS[number]) ? category! : 'All';
  const store = await getStore();
  const settings = await store.getSettings();
  const visible = (await store.listProducts()).filter((p) => isVisibleOnStorefront(p, settings.lowStockThreshold));
  const shown = active === 'All' ? visible : visible.filter((p) => bucket(p.category, p.name) === active);
  return (
    <main><section>
      <div className="sec-head"><div><div className="kicker">COLDVICE // FIRST DROP</div><h2 style={{ marginTop: 12 }}>Drop 1</h2></div>
      <p>Drop 1 is dropping soon and checkout is paused until launch. Join the registry on the home page and you hear first.</p></div>
      <nav className="cat-tabs" aria-label="Outfit categories">
        {TABS.map((t) => <Link key={t} href={t === 'All' ? '/shop' : `/shop?category=${encodeURIComponent(t)}`} className={t === active ? 'on' : ''} aria-current={t === active ? 'page' : undefined}>{t.toUpperCase()}</Link>)}
      </nav>
      {shown.length === 0 ? <div className="panel"><p>Nothing in this category yet — dropping soon.</p></div> :
      <div className="grid">{shown.map((product, i) => <ProductCard key={product.id} product={product} lowStockThreshold={settings.lowStockThreshold} prelaunch={settings.prelaunch} eager={i < 3} />)}</div>}
    </section></main>
  );
}
