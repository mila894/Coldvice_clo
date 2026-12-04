'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { clearCart, getCart, removeCartItem, type CartItem } from '@/lib/cart';
import { formatPrice } from '@/lib/types';

interface Props {
  prelaunch: boolean;
  freeShippingThreshold: number;
}

/**
 * Checkout — structure + discount-code validation only.
 * No payment provider is wired up (later step, with the owner's approval).
 * In pre-launch mode orders cannot be placed; the bag and discount check
 * still work so everything can be tested end to end.
 */
export default function CheckoutClient({ prelaunch, freeShippingThreshold }: Props) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [discountMessage, setDiscountMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setCart(getCart());
    const update = () => setCart(getCart());
    window.addEventListener('cv-cart-updated', update);
    return () => window.removeEventListener('cv-cart-updated', update);
  }, []);

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discountAmount = (subtotal * discountPercent) / 100;
  const total = subtotal - discountAmount;
  const freeShipping = total >= freeShippingThreshold;

  const applyCode = async () => {
    if (!code.trim()) return;
    setBusy(true);
    setDiscountMessage('');
    try {
      const res = await fetch('/api/discounts/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, email }),
      });
      const data = (await res.json()) as { valid?: boolean; percent?: number; reason?: string };
      if (data.valid) {
        setDiscountPercent(data.percent ?? 0);
        setDiscountMessage(`✓ ${data.percent}% off applied.`);
      } else {
        setDiscountPercent(0);
        setDiscountMessage(`✗ ${data.reason ?? 'Code not valid.'}`);
      }
    } catch {
      setDiscountMessage('✗ Could not check the code. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const placeOrder = async () => {
    if (prelaunch) return;
    if (!email.includes('@')) {
      setError('Enter your email address to place the order.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          discountCode: discountPercent > 0 ? code.trim().toUpperCase() : null,
          items: cart.map((i) => ({
            productId: i.productId,
            name: i.name,
            size: i.size,
            qty: i.qty,
            price: i.price,
          })),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; number?: string; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? 'Order failed.');
      setOrderNumber(data.number ?? null);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order failed.');
    } finally {
      setBusy(false);
    }
  };

  if (orderNumber) {
    return (
      <div className="checkout">
        <h1>ORDER {orderNumber} — RECORDED</h1>
        <div className="notice">
          <b>Payment is not connected yet.</b> Your order is recorded and the
          stock is reserved. Payment (Stripe or another provider) is a later
          step, with the owner&apos;s approval. You will be contacted at{' '}
          {email} when checkout opens.
        </div>
        <div style={{ marginTop: 24 }}>
          <Link className="btn" href="/#vault">
            BACK TO THE VAULT
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout">
      <h1>CHECKOUT</h1>
      {cart.length === 0 ? (
        <div className="panel">
          <p style={{ color: 'var(--mut)', lineHeight: 1.7 }}>
            Your bag is empty.{' '}
            <Link href="/#vault" style={{ color: 'var(--frost)' }}>
              Browse the vault →
            </Link>
          </p>
        </div>
      ) : (
        <>
          {cart.map((item, index) => (
            <div className="cart-line" key={`${item.productId}-${item.size}`}>
              <div>
                <b>{item.name}</b>
                <div className="mono">
                  Size {item.size} · Qty {item.qty}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="mono">{formatPrice(item.price * item.qty)}</div>
                <button
                  type="button"
                  onClick={() => removeCartItem(index)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--red)',
                    cursor: 'pointer',
                    fontSize: 12,
                    marginTop: 6,
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <div className="panel" style={{ marginTop: 20 }}>
            <div className="field">
              <label htmlFor="co-email">Email</label>
              <input
                id="co-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
              />
            </div>
            <div className="field">
              <label htmlFor="co-code">Discount code</label>
              <div style={{ display: 'flex', gap: 10 }}>
                <input
                  id="co-code"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="COLDVICE-XXXXXX"
                  style={{ textTransform: 'uppercase' }}
                />
                <button type="button" className="btn ghost small" onClick={applyCode} disabled={busy}>
                  APPLY
                </button>
              </div>
              {discountMessage && (
                <p className="mono" style={{ marginTop: 8, fontSize: 12, color: 'var(--frost)' }}>
                  {discountMessage}
                </p>
              )}
            </div>
          </div>

          <div className="totals">
            <div className="row">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {discountPercent > 0 && (
              <div className="row">
                <span>Discount ({discountPercent}%)</span>
                <span>−{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="row">
              <span>Shipping</span>
              <span className={freeShipping ? 'free' : ''}>
                {freeShipping ? 'FREE — over £' + freeShippingThreshold : 'Calculated at launch'}
              </span>
            </div>
            <div className="row grand">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          {error && (
            <div className="alert err" style={{ marginTop: 20 }}>
              {error}
            </div>
          )}

          {prelaunch ? (
            <div className="notice">
              <b>Checkout opens at launch.</b> Your bag and discount code are
              saved. Join the registry on the home page and you will hear first
              when the drop opens.
            </div>
          ) : (
            <button
              type="button"
              className="btn"
              style={{ width: '100%', marginTop: 20 }}
              onClick={placeOrder}
              disabled={busy}
            >
              {busy ? 'PLACING ORDER…' : 'PLACE ORDER'}
            </button>
          )}
          <div className="notice">
            <b>No payment is taken here yet.</b> Payment integration (Stripe or
            another provider) is a later step, with the owner&apos;s approval.
          </div>
        </>
      )}
    </div>
  );
}
