// COLDVICE — server-side admin authentication.
// Credentials live ONLY in environment variables (ADMIN_EMAIL,
// ADMIN_PASSWORD_HASH, ADMIN_SESSION_SECRET). Nothing is hard-coded and
// nothing auth-related ever ships to the browser. Sessions are signed JWTs
// in an httpOnly cookie, verified on every admin request.

import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE = 'cv_admin_session';
const SESSION_MAX_AGE_SECONDS = 12 * 60 * 60; // 12 hours

export interface AdminSession {
  email: string;
  role: 'owner';
}

function getSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      'ADMIN_SESSION_SECRET is not set (needs 32+ random characters). See .env.example.',
    );
  }
  return secret;
}

/**
 * The stored admin password hash. Hosts that expand `$VAR` references in
 * environment values can corrupt a raw bcrypt hash (`$2b$12$...`), so the
 * hash may also be stored base64-encoded with a `b64:` prefix, which
 * contains no dollar signs. Backslash-escaped dollar signs are unescaped.
 */
function getAdminPasswordHash(): string | null {
  const raw = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (!raw) return null;
  if (raw.startsWith('b64:')) {
    return Buffer.from(raw.slice(4), 'base64').toString('utf8');
  }
  return raw.replace(/\\\$/g, '$');
}

/** True when admin login is configured (all three env vars present). */
export function isAdminConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_EMAIL &&
      getAdminPasswordHash() &&
      process.env.ADMIN_SESSION_SECRET &&
      process.env.ADMIN_SESSION_SECRET.length >= 32,
  );
}

/** Hash a password for ADMIN_PASSWORD_HASH. Used by the setup script / README. */
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyAdminCredentials(
  email: string,
  password: string,
): Promise<boolean> {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminHash = getAdminPasswordHash();
  if (!adminEmail || !adminHash) return false;
  if (email.trim().toLowerCase() !== adminEmail.trim().toLowerCase()) return false;
  return bcrypt.compare(password, adminHash);
}

export async function createAdminSession(email: string): Promise<void> {
  const token = await new SignJWT({ email, role: 'owner' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(new TextEncoder().encode(getSecret()));
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, new TextEncoder().encode(getSecret()));
    if (typeof payload.email !== 'string') return null;
    return { email: payload.email, role: 'owner' };
  } catch {
    return null;
  }
}

/** Verify a raw session token (used by the route guard). */
export async function verifySessionToken(token: string): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(getSecret()));
    if (typeof payload.email !== 'string') return null;
    return { email: payload.email, role: 'owner' };
  } catch {
    return null;
  }
}

export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
}

// ---------------------------------------------------------------------------
// Simple in-memory rate limiting (per server instance).
// Good enough for a single-owner admin; on serverless it resets on cold
// start, which is acceptable — the password check is still the real gate.
// ---------------------------------------------------------------------------

interface RateEntry {
  count: number;
  resetAt: number;
}

const rateLimits = new Map<string, RateEntry>();

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = rateLimits.get(key);
  if (!entry || entry.resetAt <= now) {
    rateLimits.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (entry.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
    };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}
