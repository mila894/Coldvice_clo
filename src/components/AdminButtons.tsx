'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteProductAction, deleteUploadAction, setStatusAction } from '@/lib/actions';
import type { ProductStatus } from '@/lib/types';

/**
 * Two-step inline delete confirmation.
 * First click arms the button ("CONFIRM DELETE?") for a few seconds;
 * a second click while armed performs the delete. This replaces
 * window.confirm, which some browsers auto-cancel, blocking deletion.
 */
function useArmedConfirm(timeoutMs = 4000) {
  const [armed, setArmed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  /** Returns true when this click is the confirming second click. */
  function press(): boolean {
    if (armed) {
      if (timer.current) clearTimeout(timer.current);
      setArmed(false);
      return true;
    }
    setArmed(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setArmed(false), timeoutMs);
    return false;
  }

  return { armed, press };
}

export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const { armed, press } = useArmedConfirm();
  return (
    <span>
      <button
        type="button"
        className={`btn danger small${armed ? ' confirming' : ''}`}
        disabled={busy}
        aria-label={armed ? `Confirm delete ${name}` : `Delete ${name}`}
        onClick={async () => {
          if (!press()) {
            setMessage('Tap again to permanently delete. This cannot be undone.');
            return;
          }
          setMessage('');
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
        {busy ? 'DELETING…' : armed ? 'CONFIRM DELETE?' : 'DELETE'}
      </button>
      {message && (
        <div style={{ color: armed ? 'var(--amber)' : 'var(--red)', fontSize: 12, marginTop: 6 }} aria-live="polite">
          {message}
        </div>
      )}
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
  const { armed, press } = useArmedConfirm();
  return (
    <span>
      <button
        type="button"
        className={`btn danger small${armed ? ' confirming' : ''}`}
        disabled={busy}
        aria-label={armed ? `Confirm delete image ${filename}` : `Delete image ${filename}`}
        onClick={async () => {
          if (!press()) {
            setMessage('Tap again to delete. Products using it will show the placeholder.');
            return;
          }
          setMessage('');
          setBusy(true);
          const res = await deleteUploadAction(filename);
          if (!res.ok) setMessage(res.error ?? 'Delete failed.');
          setBusy(false);
        }}
      >
        {busy ? 'DELETING…' : armed ? 'CONFIRM DELETE?' : 'DELETE'}
      </button>
      {message && (
        <div style={{ color: armed ? 'var(--amber)' : 'var(--red)', fontSize: 12, marginTop: 6 }} aria-live="polite">
          {message}
        </div>
      )}
    </span>
  );
}
