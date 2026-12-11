'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteProductAction, deleteUploadAction, setStatusAction } from '@/lib/actions';
import type { ProductStatus } from '@/lib/types';

export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <span>
      <button
        type="button"
        className="btn danger small"
        disabled={busy}
        onClick={async () => {
          if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
          setBusy(true);
          const res = await deleteProductAction(id);
          if (!res.ok) {
            setMessage(res.error ?? 'Delete failed.');
            setBusy(false);
            return;
          }
          router.refresh();
        }}
      >
        DELETE
      </button>
      {message && <div style={{ color: 'var(--red)', fontSize: 12, marginTop: 6 }}>{message}</div>}
    </span>
  );
}

export function StatusButton({
  id,
  status,
  label,
}: {
  id: string;
  status: ProductStatus;
  label: string;
}) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <span>
      <button
        type="button"
        className="btn small"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const res = await setStatusAction(id, status);
          if (!res.ok) setMessage(res.error ?? 'Failed.');
          setBusy(false);
        }}
      >
        {label}
      </button>
      {message && <div style={{ color: 'var(--red)', fontSize: 12, marginTop: 6 }}>{message}</div>}
    </span>
  );
}

export function DeleteUploadButton({ filename }: { filename: string }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <span>
      <button
        type="button"
        className="btn danger small"
        disabled={busy}
        onClick={async () => {
          if (!window.confirm(`Delete image "${filename}"? Products using it will show the placeholder.`)) return;
          setBusy(true);
          const res = await deleteUploadAction(filename);
          if (!res.ok) setMessage(res.error ?? 'Delete failed.');
          setBusy(false);
        }}
      >
        DELETE
      </button>
      {message && <div style={{ color: 'var(--red)', fontSize: 12, marginTop: 6 }}>{message}</div>}
    </span>
  );
}
