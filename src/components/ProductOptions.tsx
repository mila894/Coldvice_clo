'use client';

import { useState } from 'react';

interface Props {
  productName: string;
  colours: string[];
  sizes: string[];
  /** Controlled colour (owned by ProductInteractive so the gallery swaps). */
  colour: string;
  onColourChange: (colour: string) => void;
}

/** Dropping Soon options: tappable colour/size, Notify Me opens the registry
 *  email signup carrying the chosen colour/size. No price, no checkout. */
export default function ProductOptions({ productName, colours, sizes, colour, onColourChange }: Props) {
  const [size, setSize] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const notify = () => {
    if (!size) {
      setIsError(true);
      setMessage('Choose a size first, then tap Notify Me.');
      setOpen(true);
      return;
    }
    setIsError(false);
    setMessage('');
    setOpen(true);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!size) {
      setIsError(true);
      setMessage('Choose a size first.');
      return;
    }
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
        body: JSON.stringify({
          email,
          consent,
          source: 'registry',
          interest: `${productName} — ${colour} / ${size}`,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? 'Something went wrong. Try again.');
      setMessage(`✓ You are on the list for ${productName} (${colour} / ${size}). We will email you first at launch.`);
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="selector">
        <span>COLOUR — {colour.toUpperCase()}</span>
        <div role="radiogroup" aria-label="Colour">
          {colours.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={colour === c}
              className={colour === c ? 'on' : ''}
              onClick={() => onColourChange(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="selector">
        <span>SIZE{size ? ` — ${size}` : ' — CHOOSE'}</span>
        <div role="radiogroup" aria-label="Size">
          {sizes.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={size === s}
              className={size === s ? 'on' : ''}
              onClick={() => setSize(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <button type="button" className="add pdp-notify" onClick={notify} aria-expanded={open}>
        NOTIFY ME{size ? ` — ${colour.toUpperCase()} / ${size}` : ''}
      </button>
      {open && (
        <form className="pdp-registry" onSubmit={submit}>
          <p>
            Dropping soon — join the registry for <strong>{productName}</strong>
            {size ? <> in <strong>{colour} / {size}</strong></> : ' (choose a size above)'}.
            Checkout is paused until launch.
          </p>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            aria-label="Email address"
          />
          <label className="consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>I agree to receive COLDVICE emails. I can unsubscribe at any time.</span>
          </label>
          <button type="submit" className="add pdp-notify" disabled={busy}>
            {busy ? 'REGISTERING…' : 'REGISTER FOR LAUNCH'}
          </button>
          {message && <div className={`reg-ok${isError ? ' err' : ''}`}>{message}</div>}
        </form>
      )}
      {!open && message && <div className={`reg-ok${isError ? ' err' : ''}`}>{message}</div>}
    </div>
  );
}
