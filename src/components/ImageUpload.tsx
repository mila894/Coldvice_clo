'use client';

import { useState } from 'react';

/**
 * Uploads one or more images to /api/upload and appends each returned URL
 * as its own line to the textarea with the given id (the product form's
 * images field). Files are uploaded one by one so a single failure does
 * not lose the rest.
 */
export default function ImageUpload({ textareaId }: { textareaId: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const onChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;
    setBusy(true);
    setMessage('');
    let uploaded = 0;
    let lastError = '';
    try {
      for (const file of files) {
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
          uploaded += 1;
        } catch (error) {
          lastError = error instanceof Error ? error.message : 'Upload failed.';
        }
      }
      if (uploaded === files.length) {
        setMessage(`✓ Uploaded ${uploaded} of ${files.length}`);
      } else if (uploaded > 0) {
        setMessage(`Uploaded ${uploaded} of ${files.length} — one failed: ${lastError}`);
      } else {
        setMessage(lastError || 'Upload failed.');
      }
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
        {busy ? 'UPLOADING…' : 'UPLOAD IMAGES'}
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={onChange} hidden />
      </label>
      {message && (
        <p className="mono" style={{ fontSize: 12, marginTop: 8, color: 'var(--frost)' }}>
          {message}
        </p>
      )}
    </div>
  );
}
