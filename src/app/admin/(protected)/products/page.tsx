import Link from 'next/link';
import { getStore } from '@/lib/db';
import { effectiveStatus, formatPrice, totalStock } from '@/lib/types';
import ProductForm from '@/components/ProductForm';
import { DeleteProductButton } from '@/components/AdminButtons';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ edit?: string; new?: string }>;
}

export default async function AdminProducts({ searchParams }: PageProps) {
  const params = await searchParams;
  const store = await getStore();
  const settings = await store.getSettings();
  const products = await store.listProducts();

  if (params.edit) {
    const product = await store.getProduct(params.edit);
    if (!product) {
      return (
        <div>
          <h1>PRODUCT NOT FOUND</h1>
          <p className="sub">
            <Link href="/admin/products" style={{ color: 'var(--frost)' }}>
              ← Back to products
            </Link>
          </p>
        </div>
      );
    }
    return (
      <div>
        <h1>EDIT — {product.name.toUpperCase()}</h1>
        <p className="sub">
          <Link href="/admin/products" style={{ color: 'var(--frost)' }}>
            ← Back to products
          </Link>{' '}
          ·{' '}
          <Link href={`/products/${product.slug}`} target="_blank" style={{ color: 'var(--frost)' }}>
            View on storefront ↗
          </Link>
        </p>
        <div className="panel">
          <ProductForm product={product} />
        </div>
        <div className="panel">
          <h2>Delete this item</h2>
          <p style={{ color: 'var(--mut)', marginBottom: 14 }}>
            This removes the product from the store completely and cannot be undone.
          </p>
          <DeleteProductButton id={product.id} name={product.name} />
        </div>
      </div>
    );
  }

  if (params.new) {
    return (
      <div>
        <h1>NEW PRODUCT</h1>
        <p className="sub">
          <Link href="/admin/products" style={{ color: 'var(--frost)' }}>
            ← Back to products
          </Link>
        </p>
        <div className="panel">
          <ProductForm />
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1>PRODUCTS</h1>
      <p className="sub">
        Add, edit, delete and publish products. Publishing here updates the live
        storefront instantly — no redeploy.
      </p>
      <div style={{ marginBottom: 20 }}>
        <Link className="btn" href="/admin/products?new=1">
          + ADD PRODUCT
        </Link>
      </div>
      {products.length === 0 ? (
        <div className="panel">
          <p style={{ color: 'var(--mut)' }}>No products yet. Add your first one above.</p>
        </div>
      ) : (
        <div className="panel">
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>CATEGORY</th>
                  <th>PRICE</th>
                  <th>STOCK</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/admin/products?edit=${p.id}`}>{p.name}</Link>
                      {p.isSupplierSample && (
                        <div style={{ color: 'var(--amber)', fontSize: 12, marginTop: 4 }}>
                          Supplier sample — not COLDVICE-branded
                        </div>
                      )}
                    </td>
                    <td>{p.category}</td>
                    <td>
                      {p.compareAt ? <s style={{ color: 'var(--dim)' }}>{formatPrice(p.compareAt)}</s> : null}{' '}
                      {formatPrice(p.price)}
                    </td>
                    <td>{totalStock(p)}</td>
                    <td>{effectiveStatus(p, settings.lowStockThreshold)}</td>
                    <td>
                      <Link className="btn ghost small" href={`/admin/products?edit=${p.id}`}>
                        EDIT
                      </Link>{' '}
                      <DeleteProductButton id={p.id} name={p.name} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
