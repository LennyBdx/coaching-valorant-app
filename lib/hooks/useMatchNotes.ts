import { useTeamList, type Row } from '@/lib/hooks/useTeamList';
import type { MatchNote } from '@/lib/types';

export type MatchInput = Omit<MatchNote, 'id' | 'createdAt' | 'mapSlug' | 'mapName'>;

function toNote(row: Row): MatchNote {
  return {
    id: row.id as string,
    mapSlug: row.map_slug as string,
    mapName: row.map_name as string,
    date: row.date as string,
    opponent: row.opponent as string,
    atkScore: Number(row.atk_score ?? 0),
    defScore: Number(row.def_score ?? 0),
    oppScore: Number(row.opp_score ?? 0),
    notes: (row.notes as string) ?? '',
    createdAt: row.created_at as string,
  };
}

const toRow = (n: MatchInput): Row => ({
  date: n.date, opponent: n.opponent, atk_score: n.atkScore, def_score: n.defScore, opp_score: n.oppScore, notes: n.notes,
});

export type Result = 'win' | 'loss' | 'draw';

export function getResult(n: Pick<MatchNote, 'atkScore' | 'defScore' | 'oppScore'>): Result {
  const ours = n.atkScore + n.defScore;
  return ours > n.oppScore ? 'win' : ours < n.oppScore ? 'loss' : 'draw';
}

export function useMatchNotes(mapSlug?: string) {
  const { items: notes, status, reload, create, patch, remove } = useTeamList('match-notes', toNote, mapSlug);
  const add = (map: { slug: string; name: string }, n: MatchInput) => create({ map_slug: map.slug, map_name: map.name, ...toRow(n) });
  const update = (id: string, n: MatchInput) => patch(id, toRow(n), n);
  return { notes, status, reload, add, update, remove };
}
