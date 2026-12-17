import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServer } from '@/lib/supabase-server';
import { getTeamFromCookie, refuseWithoutAdmin } from '../../_auth';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const team = getTeamFromCookie();
  if (!team) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const refused = refuseWithoutAdmin();
  if (refused) return refused;

  const db = getSupabaseServer();
  const body = await req.json();
  await db.from('match_notes').update(body).eq('id', params.id).eq('team_slug', team.slug);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const team = getTeamFromCookie();
  if (!team) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const refused = refuseWithoutAdmin();
  if (refused) return refused;

  const db = getSupabaseServer();
  await db.from('match_notes').delete().eq('id', params.id).eq('team_slug', team.slug);
  return NextResponse.json({ ok: true });
}
