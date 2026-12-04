// COLDVICE — route guard (Next.js 16 "proxy", formerly middleware).
// First line of defence only: every server action and admin page ALSO
// verifies the session server-side (see lib/auth.ts + lib/actions.ts).

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ADMIN_COOKIE, verifySessionToken } from './lib/auth';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/admin/login') return NextResponse.next();
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  if (!token) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }
  const session = await verifySessionToken(token);
  if (!session) {
    const response = NextResponse.redirect(new URL('/admin/login', request.url));
    response.cookies.delete(ADMIN_COOKIE);
    return response;
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
