import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

// Server only. Proof that the admin code was entered: an expiry date signed with the code itself,
// so changing ADMIN_CODE on the host closes every open session.
const COOKIE = 'admin_auth';
const HOURS = 12;

function sign(expiry: string): Buffer | null {
  const code = process.env.ADMIN_CODE?.trim();
  return code ? createHmac('sha256', code).update(`admin:${expiry}`).digest() : null;
}

export function openAdminSession() {
  const expiry = String(Date.now() + HOURS * 60 * 60 * 1000);
  const signature = sign(expiry);
  if (!signature) return;
  cookies().set(COOKIE, `${expiry}.${signature.toString('hex')}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: HOURS * 60 * 60,
    path: '/',
  });
}

export function closeAdminSession() {
  cookies().delete(COOKIE);
}

export function hasAdminSession(): boolean {
  const [expiry, hex] = (cookies().get(COOKIE)?.value ?? '').split('.');
  if (!expiry || !hex || !(Number(expiry) > Date.now())) return false;
  const expected = sign(expiry);
  const given = Buffer.from(hex, 'hex');
  return !!expected && given.length === expected.length && timingSafeEqual(given, expected);
}
