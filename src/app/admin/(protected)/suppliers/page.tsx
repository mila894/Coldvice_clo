import Link from 'next/link';
import { getStore } from '@/lib/db';
import { formatPrice } from '@/lib/types';
import ActionForm from '@/components/ActionForm';
import { importSupplierAction } from '@/lib/actions';

export const dynamic = 'force-dynamic';

export default async function AdminSuppliers() {
  const store = await getStore();
  const suppliers = await store.listSuppliers();

  return (
    <div>
      <h1>SUPPLIER MANAGEMENT</h1>
      <p className="sub">
        Alibaba imports and supplier records. Imports are always saved as
        drafts — never auto-published, never claimed as COLDVICE-branded until
        you confirm them.
      </p>

      <div className="panel">
        <h2>Alibaba Import</h2>
        <div className="alert">
          There is no official free Alibaba API for importing products, so this
          uses manual import: paste the product URL and fill in the details.
          The page title is read automatically when Alibaba allows it — usually
          it blocks that, so typing the product name yourself is the reliable
          path. Never bypasses Alibaba login or access restrictions.
        </div>
        <ActionForm
          action={importSupplierAction}
          submitLabel="IMPORT AS DRAFT"
          successMessage="✓ Imported as a draft. Review it in Products before publishing."
        >
          <div className="field">
            <label htmlFor="sup-url">Alibaba product URL</label>
            <input id="sup-url" name="url" type="url" required placeholder="https://www.alibaba.com/product-detail/..." />
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="sup-name">Supplier name</label>
              <input id="sup-name" name="supplierName" type="text" required />
            </div>
            <div className="field">
              <label htmlFor="sup-title">Product name (leave empty to auto-read)</label>
              <input id="sup-title" name="productTitle" type="text" />
            </div>
            <div className="field">
              <label htmlFor="sup-price">Purchase price (per unit)</label>
              <input id="sup-price" name="purchasePrice" type="number" min="0" step="0.01" required />
            </div>
            <div className="field">
              <label htmlFor="sup-currency">Currency</label>
              <input id="sup-currency" name="currency" type="text" defaultValue="GBP" />
            </div>
            <div className="field">
              <label htmlFor="sup-moq">Minimum order quantity (MOQ)</label>
              <input id="sup-moq" name="moq" type="number" min="1" step="1" defaultValue="1" required />
            </div>
            <div className="field">
              <label htmlFor="sup-ship">Shipping cost (total)</label>
              <input id="sup-ship" name="shippingCost" type="number" min="0" step="0.01" defaultValue="0" />
            </div>
          </div>
          <div className="field">
            <label htmlFor="sup-notes">Notes</label>
            <textarea id="sup-notes" name="notes" />
            <p className="hint">
              Landed cost is calculated automatically: purchase price +
              shipping ÷ MOQ.
            </p>
          </div>
        </ActionForm>
      </div>

      <div className="panel">
        <h2>Suppliers</h2>
        {suppliers.length === 0 ? (
          <p style={{ color: 'var(--mut)' }}>No suppliers imported yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>SUPPLIER</th>
                  <th>PRODUCT</th>
                  <th>PURCHASE</th>
                  <th>MOQ</th>
                  <th>SHIPPING</th>
                  <th>LANDED / UNIT</th>
                  <th>DRAFT</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <a href={s.url} target="_blank" rel="noopener">
                        {s.name} ↗
                      </a>
                    </td>
                    <td>{s.productTitle}</td>
                    <td>
                      {formatPrice(s.purchasePrice)} {s.currency}
                    </td>
                    <td>{s.moq}</td>
                    <td>{formatPrice(s.shippingCost)}</td>
                    <td>
                      <b>{formatPrice(s.landedCost)}</b>
                    </td>
                    <td>
                      {s.draftProductId ? (
                        <Link href={`/admin/products?edit=${s.draftProductId}`}>Review draft →</Link>
                      ) : (
                        '—'
                      )}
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
