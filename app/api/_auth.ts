import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { hasAdminSession } from '@/lib/admin-session';

export function getTeamFromCookie(): { slug: string } | null {
  const val = cookies().get('team_auth')?.value;
  if (!val) return null;
  const [slug, code] = val.split(':');
  if (!slug || !code) return null;
  const correct = process.env[`CODE_${slug.toUpperCase()}`];
  if (!correct || code !== correct) return null;
  return { slug };
}

/** The answer to send when the admin code was not entered in this browser, or null when it was. */
export function refuseWithoutAdmin(): NextResponse | null {
  return hasAdminSession() ? null : NextResponse.json({ error: 'Admin code required' }, { status: 403 });
}
