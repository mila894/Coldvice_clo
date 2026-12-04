'use client';

import { useState } from 'react';

/** Pre-launch registry form (home page). Email + consent, same API as the popup. */
export default function RegistryForm() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [code, setCode] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!consent) {
      setIsError(true);
      setMessage('Please tick the consent box to register.');
      return;
    }
    setBusy(true);
    setMessage('');
    setIsError(false);
    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, consent, source: 'registry' }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        code?: string;
        alreadySubscribed?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.code) {
        throw new Error(data.error ?? 'Something went wrong. Try again.');
      }
      setCode(data.code);
      setMessage(
        data.alreadySubscribed
          ? 'You are already on the list. Your code:'
          : '✓ You are on the list. Your 20% code:',
      );
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <form className="reg-form" onSubmit={submit}>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          aria-label="Email address"
        />
        <button type="submit" disabled={busy}>
          {busy ? 'REGISTERING…' : 'REGISTER'}
        </button>
      </form>
      <label
        className="consent"
        style={{
          display: 'flex',
          gap: 10,
          justifyContent: 'center',
          color: 'var(--mut)',
          fontSize: 12,
          marginTop: 14,
          cursor: 'pointer',
          lineHeight: 1.5,
        }}
      >
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          style={{ accentColor: 'var(--frost)' }}
        />
        <span>I agree to receive COLDVICE emails. I can unsubscribe at any time.</span>
      </label>
      <div className={`reg-ok${isError ? ' err' : ''}`} style={isError ? { color: 'var(--red)' } : undefined}>
        {message}
        {code ? ` ${code}` : ''}
      </div>
    </div>
  );
}
