import Link from 'next/link';
import { getStore } from '@/lib/db';
import { formatPrice, totalStock } from '@/lib/types';
import ActionForm from '@/components/ActionForm';
import { DeleteProductButton } from '@/components/AdminButtons';
import { adjustStockAction } from '@/lib/actions';

export const dynamic = 'force-dynamic';

export default async function AdminInventory() {
  const store = await getStore();
  const [products, events, settings] = await Promise.all([
    store.listProducts(),
    store.listInventoryEvents(),
    store.getSettings(),
  ]);

  return (
    <div>
      <h1>INVENTORY</h1>
      <p className="sub">
        Add or remove stock per size. Stock can never go below zero, and every
        change is recorded below. When total stock hits zero, the product shows
        OUT OF STOCK on the storefront automatically. Use DELETE in the stock
        table to remove an item completely.
      </p>

      <div className="panel">
        <h2>Adjust stock</h2>
        <ActionForm
          action={adjustStockAction}
          submitLabel="APPLY ADJUSTMENT"
          successMessage="✓ Stock updated."
        >
          <div className="form-grid">
            <div className="field">
              <label htmlFor="inv-product">Product</label>
              <select id="inv-product" name="productId" required>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="inv-size">Size</label>
              <select id="inv-size" name="size" required>
                {['XS', 'S', 'M', 'L', 'XL'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="inv-delta">Adjustment (+ add / − remove)</label>
              <input id="inv-delta" name="delta" type="number" step="1" required placeholder="e.g. 10 or -5" />
            </div>
            <div className="field">
              <label htmlFor="inv-reason">Reason</label>
              <input id="inv-reason" name="reason" type="text" placeholder="e.g. New delivery" />
            </div>
          </div>
        </ActionForm>
      </div>

      <div className="panel">
        <h2>Stock levels</h2>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>XS</th>
                <th>S</th>
                <th>M</th>
                <th>L</th>
                <th>XL</th>
                <th>TOTAL</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const stockOf = (size: string) =>
                  p.sizes.find((s) => s.size === size)?.stock ?? 0;
                const total = totalStock(p);
                return (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    {['XS', 'S', 'M', 'L', 'XL'].map((s) => (
                      <td key={s}>{stockOf(s)}</td>
                    ))}
                    <td>
                      <b>{total}</b>
                    </td>
                    <td>
                      {total <= 0
                        ? 'OUT OF STOCK'
                        : total <= settings.lowStockThreshold
                          ? 'LOW STOCK'
                          : 'IN STOCK'}
                    </td>
                    <td>
                      <Link className="btn ghost small" href={`/admin/products?edit=${p.id}`}>
                        EDIT
                      </Link>{' '}
                      <DeleteProductButton id={p.id} name={p.name} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p style={{ color: 'var(--dim)', fontSize: 12, marginTop: 12 }}>
          Low-stock threshold: {settings.lowStockThreshold} units (change in
          Settings). Prices: {products.map((p) => `${p.name} ${formatPrice(p.price)}`).join(' · ')}
        </p>
      </div>

      <div className="panel">
        <h2>Adjustment history</h2>
        {events.length === 0 ? (
          <p style={{ color: 'var(--mut)' }}>No stock changes yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>WHEN</th>
                  <th>PRODUCT</th>
                  <th>SIZE</th>
                  <th>CHANGE</th>
                  <th>RESULT</th>
                  <th>REASON</th>
                  <th>BY</th>
                </tr>
              </thead>
              <tbody>
                {events.slice(0, 50).map((e) => (
                  <tr key={e.id}>
                    <td>{new Date(e.createdAt).toLocaleString('en-GB')}</td>
                    <td>{e.productName}</td>
                    <td>{e.size}</td>
                    <td>
                      {e.delta > 0 ? '+' : ''}
                      {e.delta}
                    </td>
                    <td>{e.resultingStock}</td>
                    <td>{e.reason}</td>
                    <td>{e.by}</td>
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
