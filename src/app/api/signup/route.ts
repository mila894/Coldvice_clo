import { NextResponse } from 'next/server';
import { getStore } from '@/lib/db';
import { checkRateLimit } from '@/lib/auth';
import { isValidEmail } from '@/lib/utils';

export const dynamic = 'force-dynamic';

/**
 * POST /api/signup — email signup for the popup and the registry.
 * Body: { email, consent: true, source: 'popup' | 'registry' }
 * Issues a unique discount code. Same email twice = same code, no duplicate.
 */
export async function POST(request: Request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const rate = checkRateLimit(`signup:${ip}`, 20, 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Too many signups. Try again in a minute.' },
      { status: 429 },
    );
  }
  try {
    const body = (await request.json()) as {
      email?: string;
      consent?: boolean;
      source?: string;
    };
    if (!body.consent) {
      return NextResponse.json(
        { ok: false, error: 'Please tick the consent box to join.' },
        { status: 400 },
      );
    }
    if (!body.email || !isValidEmail(body.email)) {
      return NextResponse.json(
        { ok: false, error: 'Enter a valid email address.' },
        { status: 400 },
      );
    }
    const source = body.source === 'registry' ? 'registry' : 'popup';
    const store = await getStore();
    const { subscriber, isNew } = await store.addSubscriber(body.email, source);
    return NextResponse.json({
      ok: true,
      code: subscriber.code,
      alreadySubscribed: !isNew,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Signup failed.' },
      { status: 500 },
    );
  }
}
