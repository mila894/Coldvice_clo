'use client';

import ActionForm from './ActionForm';
import ImageUpload from './ImageUpload';
import { createProductAction, updateProductAction } from '@/lib/actions';
import { PRODUCT_STATUSES, type Product } from '@/lib/types';

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function ProductForm({ product }: { product?: Product | null }) {
  const stockOf = (size: string) =>
    product?.sizes.find((s) => s.size === size)?.stock ?? 0;
  return (
    <ActionForm
      action={product ? updateProductAction : createProductAction}
      submitLabel={product ? 'SAVE CHANGES' : 'CREATE PRODUCT'}
      successMessage={product ? '✓ Product saved.' : '✓ Product created as draft.'}
    >
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="field">
        <label htmlFor="pf-name">Name</label>
        <input id="pf-name" name="name" type="text" required defaultValue={product?.name ?? ''} />
      </div>
      <div className="field">
        <label htmlFor="pf-desc">Description</label>
        <textarea id="pf-desc" name="description" defaultValue={product?.description ?? ''} />
      </div>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="pf-price">Price (£)</label>
          <input
            id="pf-price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            required
            defaultValue={product?.price ?? ''}
          />
        </div>
        <div className="field">
          <label htmlFor="pf-compare">Compare-at price (£) — optional</label>
          <input
            id="pf-compare"
            name="compareAt"
            type="number"
            min="0"
            step="0.01"
            defaultValue={product?.compareAt ?? ''}
          />
        </div>
        <div className="field">
          <label htmlFor="pf-cat">Category</label>
          <input
            id="pf-cat"
            name="category"
            type="text"
            defaultValue={product?.category ?? 'T-Shirts'}
          />
        </div>
        <div className="field">
          <label htmlFor="pf-status">Status</label>
          <select id="pf-status" name="status" defaultValue={product?.status ?? 'Draft'}>
            {PRODUCT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="pf-publish">Scheduled drop (optional)</label>
        <input
          id="pf-publish"
          name="publishAt"
          type="datetime-local"
          defaultValue={toLocalInput(product?.publishAt ?? null)}
        />
        <p className="hint">
          Leave empty to publish immediately when the status allows it. A future
          date hides the product until then.
        </p>
      </div>
      <div className="field">
        <label>Stock per size</label>
        <div className="form-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
          {SIZES.map((size) => (
            <div key={size}>
              <label htmlFor={`pf-stock-${size}`} style={{ fontSize: 11 }}>{size}</label>
              <input
                id={`pf-stock-${size}`}
                name={`stock_${size}`}
                type="number"
                min="0"
                step="1"
                defaultValue={stockOf(size)}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="field">
        <label htmlFor="pf-images">Product images — one URL per line (admin uploads only)</label>
        <textarea
          id="pf-images"
          name="images"
          defaultValue={(product?.images ?? []).map((i) => i.url).join('\n')}
        />
        <div style={{ marginTop: 10 }}>
          <ImageUpload textareaId="pf-images" />
        </div>
      </div>
      <label className="checkrow">
        <input
          type="checkbox"
          name="isColdviceBranded"
          defaultChecked={product ? product.isColdviceBranded : true}
        />
        This is a COLDVICE product (required before a supplier sample can be published)
      </label>
      {product?.isSupplierSample && (
        <div className="alert warn">
          Supplier sample — imported, not COLDVICE-branded until you confirm it
          above. It cannot be published while unconfirmed.
        </div>
      )}
    </ActionForm>
  );
}
