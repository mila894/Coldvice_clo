'use client';

import { useState } from 'react';

/**
 * Uploads an image to /api/upload and appends the returned URL to the
 * textarea with the given id (the product form's images field).
 */
export default function ImageUpload({ textareaId }: { textareaId: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const onChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setMessage('');
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: form });
      const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !data.ok || !data.url) {
        throw new Error(data.error ?? 'Upload failed.');
      }
      const textarea = document.getElementById(textareaId) as HTMLTextAreaElement | null;
      if (textarea) {
        textarea.value = textarea.value ? `${textarea.value.trim()}\n${data.url}` : data.url;
      }
      setMessage(`✓ Uploaded: ${data.url}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setBusy(false);
      event.target.value = '';
    }
  };

  return (
    <div>
      <label
        className="btn ghost small"
        style={{ display: 'inline-block', cursor: 'pointer' }}
      >
        {busy ? 'UPLOADING…' : 'UPLOAD IMAGE'}
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onChange} hidden />
      </label>
      {message && (
        <p className="mono" style={{ fontSize: 12, marginTop: 8, color: 'var(--frost)' }}>
          {message}
        </p>
      )}
    </div>
  );
}
