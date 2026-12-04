import { NextResponse } from 'next/server';
import { getStore } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** POST /api/discounts/validate — { code, email } → { valid, percent, reason } */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { code?: string; email?: string };
    if (!body.code) {
      return NextResponse.json({ valid: false, percent: 0, reason: 'Enter a code.' });
    }
    const store = await getStore();
    const result = await store.validateDiscount(body.code, body.email ?? '');
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { valid: false, percent: 0, reason: error instanceof Error ? error.message : 'Validation failed.' },
      { status: 500 },
    );
  }
}
