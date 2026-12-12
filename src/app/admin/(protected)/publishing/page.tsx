import Link from 'next/link';
import { nowMs } from '@/lib/utils';
import { getStore } from '@/lib/db';
import { effectiveStatus, formatPrice } from '@/lib/types';
import { StatusButton } from '@/components/AdminButtons';
import ActionForm from '@/components/ActionForm';
import { scheduleDropAction } from '@/lib/actions';

export const dynamic = 'force-dynamic';

export default async function AdminPublishing() {
  const store = await getStore();
  const settings = await store.getSettings();
  const products = await store.listProducts();
  const now = nowMs();

  const drafts = products.filter((p) => p.status === 'Draft');
  const scheduled = products.filter(
    (p) => p.publishAt !== null && new Date(p.publishAt).getTime() > now,
  );
  const live = products.filter(
    (p) =>
      ['Dropping Soon', 'In Stock', 'Low Stock', 'Out of Stock'].includes(
        effectiveStatus(p, settings.lowStockThreshold),
      ) && !(p.publishAt !== null && new Date(p.publishAt).getTime() > now),
  );
  const archived = products.filter((p) => p.status === 'Archived');

  const row = (p: (typeof products)[number], actions: React.ReactNode) => (
    <tr key={p.id}>
      <td>
        <Link href={`/admin/products?edit=${p.id}`}>{p.name}</Link>
      </td>
      <td>{effectiveStatus(p, settings.lowStockThreshold)}</td>
      <td>{p.publishAt ? new Date(p.publishAt).toLocaleString('en-GB') : '—'}</td>
      <td>{formatPrice(p.price)}</td>
      <td>{actions}</td>
    </tr>
  );

  return (
    <div>
      <h1>PUBLISHING</h1>
      <p className="sub">
        Preview, publish, unpublish and schedule drops. Publishing here updates
        the live storefront instantly — no redeploy, no code edits.
      </p>

      <div className="panel">
        <h2>Drafts — not visible on the storefront</h2>
        {drafts.length === 0 ? (
          <p style={{ color: 'var(--mut)' }}>No drafts.</p>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>STATUS</th>
                  <th>SCHEDULED FOR</th>
                  <th>PRICE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {drafts.map((p) =>
                  row(
                    p,
                    <>
                      <StatusButton id={p.id} status="In Stock" label="PUBLISH NOW" />{' '}
                      <Link className="btn ghost small" href={`/products/${p.slug}`} target="_blank">
                        PREVIEW ↗
                      </Link>
                    </>,
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel">
        <h2>Schedule a drop</h2>
        <ActionForm
          action={scheduleDropAction}
          submitLabel="SCHEDULE DROP"
          successMessage="✓ Drop scheduled."
        >
          <div className="form-grid">
            <div className="field">
              <label htmlFor="pub-product">Product</label>
              <select id="pub-product" name="productId" required>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="pub-when">Go live at (leave empty to clear)</label>
              <input id="pub-when" name="publishAt" type="datetime-local" />
            </div>
          </div>
        </ActionForm>
        {scheduled.length > 0 && (
          <div className="table-wrap" style={{ marginTop: 20 }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>STATUS</th>
                  <th>SCHEDULED FOR</th>
                  <th>PRICE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {scheduled.map((p) =>
                  row(
                    p,
                    <StatusButton id={p.id} status="Draft" label="CANCEL DROP" />,
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel">
        <h2>Live on the storefront</h2>
        {live.length === 0 ? (
          <p style={{ color: 'var(--mut)' }}>Nothing live right now.</p>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>STATUS</th>
                  <th>SCHEDULED FOR</th>
                  <th>PRICE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {live.map((p) =>
                  row(
                    p,
                    <>
                      <StatusButton id={p.id} status="Draft" label="UNPUBLISH" />{' '}
                      <StatusButton id={p.id} status="Archived" label="ARCHIVE" />{' '}
                      <Link className="btn ghost small" href={`/products/${p.slug}`} target="_blank">
                        VIEW ↗
                      </Link>
                    </>,
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {archived.length > 0 && (
        <div className="panel">
          <h2>Archived</h2>
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>STATUS</th>
                  <th>SCHEDULED FOR</th>
                  <th>PRICE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {archived.map((p) =>
                  row(
                    p,
                    <StatusButton id={p.id} status="Draft" label="RESTORE TO DRAFT" />,
                  ),
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
