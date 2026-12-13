import Link from 'next/link';
import { nowMs } from '@/lib/utils';
import { getStore, storeBackend } from '@/lib/db';
import { effectiveStatus, formatPrice, totalStock } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const store = await getStore();
  const [products, orders, events, settings] = await Promise.all([
    store.listProducts(),
    store.listOrders(),
    store.listInventoryEvents(),
    store.getSettings(),
  ]);
  const backend = storeBackend();
  const now = nowMs();

  const published = products.filter(
    (p) => effectiveStatus(p, settings.lowStockThreshold) !== 'Draft' && p.status !== 'Archived',
  );
  const drafts = products.filter((p) => p.status === 'Draft');
  const totalInventory = products.reduce((sum, p) => sum + totalStock(p), 0);
  const lowStock = products.filter(
    (p) => effectiveStatus(p, settings.lowStockThreshold) === 'Low Stock',
  );
  const outOfStock = products.filter(
    (p) => effectiveStatus(p, settings.lowStockThreshold) === 'Out of Stock',
  );
  const upcomingDrops = products.filter(
    (p) =>
      p.status === 'Dropping Soon' ||
      (p.publishAt !== null && new Date(p.publishAt).getTime() > now),
  );
  const recentProducts = [...products]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);

  return (
    <div>
      <h1>COLDVICE HQ</h1>
      <p className="sub">
        One store, one product database. Data backend:{' '}
        <b style={{ color: backend === 'postgres' ? 'var(--frost)' : 'var(--amber)' }}>
          {backend === 'postgres' ? 'Vercel Postgres' : 'Local file (dev only)'}
        </b>
        {backend === 'file' &&
          ' — set POSTGRES_URL in production, or the data will not persist on Vercel.'}
      </p>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="n">{products.length}</div>
          <div className="l">TOTAL PRODUCTS</div>
        </div>
        <div className="stat-card">
          <div className="n">{published.length}</div>
          <div className="l">PUBLISHED / LIVE</div>
        </div>
        <div className="stat-card">
          <div className="n">{drafts.length}</div>
          <div className="l">DRAFTS</div>
        </div>
        <div className="stat-card">
          <div className="n">{totalInventory}</div>
          <div className="l">TOTAL INVENTORY</div>
        </div>
        <div className={`stat-card${lowStock.length > 0 ? ' warn' : ''}`}>
          <div className="n">{lowStock.length}</div>
          <div className="l">LOW STOCK</div>
        </div>
        <div className={`stat-card${outOfStock.length > 0 ? ' bad' : ''}`}>
          <div className="n">{outOfStock.length}</div>
          <div className="l">OUT OF STOCK</div>
        </div>
        <div className="stat-card">
          <div className="n">{upcomingDrops.length}</div>
          <div className="l">UPCOMING DROPS</div>
        </div>
        <div className="stat-card">
          <div className="n">{orders.length}</div>
          <div className="l">ORDERS</div>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="alert warn">
          Low stock: {lowStock.map((p) => p.name).join(', ')}. Top up in{' '}
          <Link href="/admin/inventory" style={{ color: 'var(--frost)' }}>
            Inventory →
          </Link>
        </div>
      )}
      {outOfStock.length > 0 && (
        <div className="alert err">
          Out of stock: {outOfStock.map((p) => p.name).join(', ')}. These show
          OUT OF STOCK on the storefront automatically.
        </div>
      )}

      <div className="panel">
        <h2>Upcoming drops</h2>
        {upcomingDrops.length === 0 ? (
          <p style={{ color: 'var(--mut)' }}>No drops scheduled.</p>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>STATUS</th>
                  <th>SCHEDULED FOR</th>
                  <th>PRICE</th>
                </tr>
              </thead>
              <tbody>
                {upcomingDrops.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/admin/products?edit=${p.id}`}>{p.name}</Link>
                    </td>
                    <td>{effectiveStatus(p, settings.lowStockThreshold)}</td>
                    <td>
                      {p.publishAt ? new Date(p.publishAt).toLocaleString('en-GB') : '—'}
                    </td>
                    <td>{formatPrice(p.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel">
        <h2>Recent changes</h2>
        {events.length === 0 && recentProducts.length === 0 ? (
          <p style={{ color: 'var(--mut)' }}>No changes yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>WHEN</th>
                  <th>WHAT</th>
                  <th>DETAIL</th>
                </tr>
              </thead>
              <tbody>
                {events.slice(0, 8).map((e) => (
                  <tr key={e.id}>
                    <td>{new Date(e.createdAt).toLocaleString('en-GB')}</td>
                    <td>Stock {e.delta > 0 ? 'added' : 'removed'}</td>
                    <td>
                      {e.productName} ({e.size}): {e.delta > 0 ? '+' : ''}
                      {e.delta} → {e.resultingStock} · {e.reason}
                    </td>
                  </tr>
                ))}
                {recentProducts.map((p) => (
                  <tr key={`p-${p.id}`}>
                    <td>{new Date(p.updatedAt).toLocaleString('en-GB')}</td>
                    <td>Product updated</td>
                    <td>
                      {p.name} — {p.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
