'use client';

import { useCallback, useEffect, useState } from 'react';
import type { PopupSettings } from '@/lib/types';

interface Props {
  popup: PopupSettings;
}

const LAST_SHOWN_KEY = 'cv_popup_last';

/**
 * COLDVICE signup popup — black-and-silver, minimalist.
 * GET 20% OFF / Join the COLDVICE inner circle.
 * Email signup + consent checkbox; the server issues a unique discount code.
 * Shows once per frequency window (localStorage), or when the owner opens it
 * on purpose (the "cv-open-popup" event, e.g. Notify Me buttons).
 */
export default function SignupPopup({ popup }: Props) {
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [code, setCode] = useState<string | null>(null);

  const open = useCallback(() => {
    setMessage('');
    setIsError(false);
    setVisible(true);
  }, []);

  useEffect(() => {
    if (!popup.enabled) return;
    const openViaEvent = () => open();
    window.addEventListener('cv-open-popup', openViaEvent);
    let lastShown = 0;
    try {
      lastShown = Number(window.localStorage.getItem(LAST_SHOWN_KEY) ?? 0);
    } catch {
      lastShown = 0;
    }
    const dueAgain =
      Date.now() - lastShown > popup.frequencyDays * 24 * 60 * 60 * 1000;
    if (!dueAgain) return () => window.removeEventListener('cv-open-popup', openViaEvent);
    const timer = window.setTimeout(open, popup.delaySeconds * 1000);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('cv-open-popup', openViaEvent);
    };
  }, [popup.enabled, popup.delaySeconds, popup.frequencyDays, open]);

  const close = () => {
    try {
      window.localStorage.setItem(LAST_SHOWN_KEY, String(Date.now()));
    } catch {
      /* storage unavailable — popup may show again */
    }
    setVisible(false);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!consent) {
      setIsError(true);
      setMessage('Please tick the consent box to join.');
      return;
    }
    setBusy(true);
    setMessage('');
    setIsError(false);
    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, consent, source: 'popup' }),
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
          ? 'You are already on the list — here is your code.'
          : 'You are in. Your code:',
      );
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="popup-overlay" role="dialog" aria-modal="true" aria-label="Get 20% off">
      <div className="popup-box">
        <button type="button" className="popup-close" onClick={close} aria-label="Close">
          ×
        </button>
        <div className="eyebrow">COLDVICE // INNER CIRCLE</div>
        <h2>GET 20% OFF</h2>
        <h3>Join the COLDVICE inner circle.</h3>
        <p>
          Get exclusive access to upcoming drops, new releases and special offers.
        </p>
        {code ? (
          <div>
            <div className="popup-code">{code}</div>
            <p style={{ marginTop: 14 }}>
              Use this code at checkout for 20% off your first order. One use per
              customer.
            </p>
            <button type="button" className="btn" onClick={close}>
              DONE
            </button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              aria-label="Email address"
            />
            <label className="consent">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                I agree to receive COLDVICE emails about drops, releases and offers.
                I can unsubscribe at any time. See our privacy information in the
                footer.
              </span>
            </label>
            <button type="submit" className="btn" disabled={busy}>
              {busy ? 'CLAIMING…' : 'CLAIM MY 20% DISCOUNT'}
            </button>
            {message && (
              <div className={`popup-msg${isError ? ' err' : ''}`}>{message}</div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
