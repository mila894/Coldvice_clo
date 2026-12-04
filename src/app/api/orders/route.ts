import { NextResponse } from 'next/server';
import { getStore } from '@/lib/db';
import { isValidEmail } from '@/lib/utils';

export const dynamic = 'force-dynamic';

/**
 * POST /api/orders — creates an order with server-side stock validation.
 * Body: { email, items: [{ productId, name, size, qty, price }], discountCode? }
 * Stock is re-checked and reserved in the store — no overselling.
 * No payment is taken here: payment integration is a later step.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      items?: { productId: string; name: string; size: string; qty: number; price: number }[];
      discountCode?: string | null;
    };
    if (!body.email || !isValidEmail(body.email)) {
      return NextResponse.json({ ok: false, error: 'Enter a valid email address.' }, { status: 400 });
    }
    if (!body.items || body.items.length === 0) {
      return NextResponse.json({ ok: false, error: 'Your bag is empty.' }, { status: 400 });
    }
    const store = await getStore();
    const settings = await store.getSettings();
    if (settings.prelaunch) {
      return NextResponse.json(
        { ok: false, error: 'Checkout opens at launch. Join the registry to be notified.' },
        { status: 409 },
      );
    }
    const order = await store.createOrder({
      items: body.items,
      customerEmail: body.email,
      discountCode: body.discountCode ?? null,
    });
    return NextResponse.json({ ok: true, number: order.number, total: order.total });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Order failed.' },
      { status: 400 },
    );
  }
}
